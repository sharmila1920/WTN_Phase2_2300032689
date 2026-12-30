# System Architecture — Student Management Microservices

## 1. High-Level Microservices Architecture

```mermaid
flowchart TB
    Client["React 18 / Vite Frontend\n(Port 5173)\nJWT Bearer Auth"]
    GW["API Gateway\nSpring Cloud Gateway\n(Port 8080)\nCORS + Route Filters"]
    Eureka["Eureka Discovery Server\n(Port 8761)"]

    subgraph Services["Core Microservices"]
        SS["Student Registration & Auth Service\n(Port 8081)\nSpring Security + JWT\nOpenFeign + Resilience4J"]
        CS["Course Management Service\n(Port 8082)\nCatalog & Credits"]
        MS["Marks Management Service\n(Port 8083)\nGrades & Notifications"]
    end

    subgraph Data["Databases (MySQL 8)"]
        SDB[("student_db")]
        CDB[("course_db")]
        MDB[("marks_db")]
    end

    Kafka[["Apache Kafka\nTopic: student-events\n(Port 9092)"]]

    Client -->|"HTTP / JSON + JWT"| GW
    GW -->|"lb://STUDENT-SERVICE"| SS
    GW -->|"lb://COURSE-SERVICE"| CS
    GW -->|"lb://MARKS-SERVICE"| MS

    SS -.->|Register & Discover| Eureka
    CS -.->|Register & Discover| Eureka
    MS -.->|Register & Discover| Eureka
    GW -.->|Discover Routes| Eureka

    SS -->|"OpenFeign + CircuitBreaker"| CS
    SS -->|"OpenFeign + CircuitBreaker"| MS

    SS -->|Publish STUDENT_REGISTERED| Kafka
    Kafka -->|Consume student-events| MS

    SS --> SDB
    CS --> CDB
    MS --> MDB
```

---

## 2. Database ER Diagram (Logical View)

```mermaid
erDiagram
    USERS {
        bigint user_id PK
        varchar username UK
        varchar email UK
        varchar password
        enum role
        varchar full_name
    }
    DEPARTMENTS {
        bigint department_id PK
        varchar department_code UK
        varchar department_name UK
        varchar hod_name
    }
    ADDRESSES {
        bigint address_id PK
        varchar street
        varchar city
        varchar state
        varchar postal_code
        varchar country
    }
    STUDENTS {
        bigint student_id PK
        varchar roll_number UK
        varchar student_name
        varchar department
        varchar email UK
        double marks
        bigint address_id FK
        bigint department_id FK
    }
    STUDENT_COURSE_ENROLLMENTS {
        bigint student_id FK
        varchar course_code
    }
    COURSES {
        bigint course_id PK
        varchar course_code UK
        varchar course_name
        varchar department
        int credits
        varchar instructor
    }
    MARKS {
        bigint marks_id PK
        bigint student_id
        varchar course_code
        int semester
        double internal_marks
        double external_marks
        double total_marks
        varchar grade
        varchar status
    }
    EVENT_NOTIFICATIONS {
        bigint notification_id PK
        varchar event_type
        bigint student_id
        varchar student_name
        varchar message
    }

    DEPARTMENTS ||--o{ STUDENTS : "has many (1:N)"
    ADDRESSES ||--|| STUDENTS : "belongs to (1:1)"
    STUDENTS ||--o{ STUDENT_COURSE_ENROLLMENTS : "enrolls (M:N ref)"
    COURSES ||..o{ STUDENT_COURSE_ENROLLMENTS : "referenced by code"
    STUDENTS ||..o{ MARKS : "logical link (student_id)"
```

---

## 3. Event-Driven Flow (Apache Kafka)

```mermaid
sequenceDiagram
    actor Admin as Admin (React UI)
    participant GW as API Gateway (8080)
    participant SS as Student Service (8081)
    participant DB1 as student_db
    participant K as Kafka (student-events)
    participant MS as Marks Service (8083)
    participant DB3 as marks_db

    Admin->>GW: POST /api/students (with JWT)
    GW->>SS: Forward request
    SS->>DB1: Save Student record
    DB1-->>SS: Saved Student (ID)
    SS->>K: Publish StudentEvent (STUDENT_REGISTERED)
    SS-->>Admin: 201 Created (Student DTO)
    K-->>MS: Deliver StudentEvent
    MS->>DB3: Save EventNotification log
    Note over MS,DB3: Admin/Faculty view notifications via GET /api/marks/notifications
```

---

## 4. JWT Authentication & RBAC Flow

```mermaid
sequenceDiagram
    actor User
    participant FE as React Frontend
    participant GW as API Gateway
    participant SS as Student Service (Auth)

    User->>FE: Submit username & password
    FE->>GW: POST /api/auth/login
    GW->>SS: Route to AuthController
    SS->>SS: Authenticate via AuthenticationManager + BCrypt
    SS-->>FE: 200 OK { token, username, role, fullName }
    FE->>FE: Store JWT in localStorage (AuthContext)
    User->>FE: Navigate to /students
    FE->>GW: GET /api/students (Authorization: Bearer <JWT>)
    GW->>SS: Validate JWT signature, expiry & role
    SS-->>FE: 200 OK (Student list)
```

---

## 5. Circuit Breaker States (Resilience4J)

```mermaid
stateDiagram-v2
    [*] --> CLOSED
    CLOSED --> OPEN : Failure rate >= 50% (over sliding window of 5 calls)
    OPEN --> HALF_OPEN : Wait duration (10s) expires
    HALF_OPEN --> CLOSED : Permitted probe calls (3) succeed
    HALF_OPEN --> OPEN : Probe calls fail again
```

---

## 6. Monolithic vs Microservices Comparison

| Aspect | Monolithic Architecture | Microservices Architecture |
|--------|-------------------------|----------------------------|
| Deployment | Single deployable JAR/WAR | Independent service deployments |
| Database | Single shared database | Database-per-service (`student_db`, `course_db`, `marks_db`) |
| Scaling | Scale entire app together | Scale high-load services independently |
| Fault Isolation | Failure can crash entire app | Resilience4J isolates failing service with fallbacks |
| Communication | In-process method calls | HTTP/REST (OpenFeign) & async events (Kafka) |
| Complexity | Simpler ops & debugging initially | Needs Eureka, API Gateway, distributed logging & CI/CD |
