# Capstone Project — Student Management Microservices Application

An end-to-end full-stack **Student Management System** built with **Spring Boot 3 / Spring Cloud Microservices**, **JWT Role-Based Security**, **MySQL**, **Apache Kafka**, **Resilience4J Circuit Breaker**, **OpenAPI/Swagger**, and a **React + Vite** frontend.

---

## 1. Project Introduction & Problem Statement

Educational institutions struggle with fragmented spreadsheets and monolithic systems when managing student registration, course catalogs, enrollments, and academic marks. Scaling registration traffic, isolating failures, and enforcing role-based access for **Admins**, **Faculty**, and **Students** becomes difficult.

This project solves that with a **cloud-ready, event-driven microservices architecture**:
- Independent services for **Students & Auth**, **Courses**, and **Marks & Notifications**
- Centralized **Service Discovery (Eureka)** and **API Gateway (Spring Cloud Gateway)**
- Stateless **JWT Authentication & RBAC** (`ADMIN`, `FACULTY`, `STUDENT`)
- **Resilience4J Circuit Breaker** with graceful fallback when dependent services are unavailable
- **Apache Kafka** event-driven notifications (`student-events` topic)
- Responsive **React 18** web dashboard with protected routes and real-time CRUD integration

---

## 2. Folder Structure

```text
Capstone_Project/
├── Frontend/                                # React 18 + Vite + React Router + Axios
├── Backend/                                 # Maven Multi-Module Spring Boot 3.2 / Cloud 2023
│   ├── pom.xml
│   ├── docker-compose.yml                   # MySQL 8 + Zookeeper + Kafka
│   ├── eureka-server/                       # Port 8761 - Service Registry
│   ├── api-gateway/                         # Port 8080 - Unified Routing & CORS
│   ├── student-service/                     # Port 8081 - Auth/JWT, Students, Feign + Resilience4J, Kafka Producer
│   ├── course-service/                      # Port 8082 - Courses CRUD
│   └── marks-service/                       # Port 8083 - Marks CRUD, Kafka Consumer & Notifications
├── database/
│   ├── 01_init_databases.sql                # Databases & tables for all 3 services
│   ├── 02_seed_data.sql                     # Sample users, departments, courses, students, marks
│   └── 03_practice_queries.sql              # Verification & analytical SQL queries
├── documentation/
│   ├── ARCHITECTURE.md                      # Mermaid diagrams (Architecture, ER, Sequence, Kafka, JWT)
│   ├── API_DOCUMENTATION.md                 # Full REST endpoint reference
│   ├── GENAI_EVALUATION.md                  # GenAI test cases, debugging, SQL & code review
│   ├── WTN_Student_Management.postman_collection.json
│   └── screenshots/
└── README.md
```

---

## 3. Microservices Port & Database Map

| Service            | Port | Database     | Responsibility |
|--------------------|------|--------------|----------------|
| `eureka-server`    | 8761 | —            | Service discovery & registry dashboard |
| `api-gateway`      | 8080 | —            | Routes `/api/auth/**`, `/api/students/**`, `/api/courses/**`, `/api/marks/**` |
| `student-service`  | 8081 | `student_db` | Auth (JWT), Student CRUD, Dept/Address/Course links, OpenFeign, Resilience4J, Kafka Producer |
| `course-service`   | 8082 | `course_db`  | Course Catalog CRUD & credit/department management |
| `marks-service`    | 8083 | `marks_db`   | Marks CRUD, grade/pass-fail computation, Kafka Consumer, notification log |
| `Frontend` (Vite)  | 5173 | —            | React SPA connecting via API Gateway (`http://localhost:8080/api`) |

---

## 4. Default Seed Credentials

*(Created by `database/02_seed_data.sql` and seeded on startup if absent by `DataSeeder` in `student-service`)*

| Role    | Username | Password      | Access |
|---------|----------|---------------|--------|
| ADMIN   | `admin`  | `Admin@123`   | Full CRUD across Students, Courses, Marks, Notifications |
| FACULTY | `faculty`| `Faculty@123` | View Students/Courses, Create/Update Marks |
| STUDENT | `student`| `Student@123` | Read-only access to Courses & Student/Marks profile |

---

## 5. Step-by-Step Setup

### A. Database & Kafka (Docker Compose)
```bash
cd Capstone_Project/Backend
docker compose up -d
```
Verify containers: MySQL (`localhost:3306`), Kafka (`localhost:9092`), Zookeeper (`localhost:2181`).

### B. Build & Run Backend Microservices
```bash
cd Capstone_Project/Backend
mvn clean package -DskipTests
```
Start in separate terminals (or IDE run configurations):
```bash
mvn -pl eureka-server spring-boot:run
mvn -pl course-service spring-boot:run
mvn -pl marks-service spring-boot:run
mvn -pl student-service spring-boot:run
mvn -pl api-gateway spring-boot:run
```
- Eureka Dashboard: `http://localhost:8761`
- Student Swagger UI: `http://localhost:8081/swagger-ui.html`
- Course Swagger UI: `http://localhost:8082/swagger-ui.html`
- Marks Swagger UI: `http://localhost:8083/swagger-ui.html`

### C. Run Unit & Integration Tests
```bash
cd Capstone_Project/Backend
mvn test
```

### D. Run Frontend
```bash
cd Capstone_Project/Frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

---

## 6. Final Demonstration Checklist (Evaluation Guide)

1. **Project introduction** — Overview & goals in this README
2. **Problem statement** — Section 1 above
3. **Architecture diagram** — See `documentation/ARCHITECTURE.md`
4. **Database design** — See `database/01_init_databases.sql` & ER diagram in `ARCHITECTURE.md`
5. **Frontend application** — Login, Register, Dashboard, Students, Courses, Marks pages
6. **Backend REST APIs** — Full CRUD verified via Swagger UI & Postman collection
7. **Microservices communication** — `student-service` calls `course-service` & `marks-service` via OpenFeign + LoadBalancer
8. **JWT authentication** — `/api/auth/login` issues JWT; protected endpoints enforce `ADMIN`/`FACULTY`/`STUDENT`
9. **Kafka integration** — Registering a student publishes to `student-events`; `marks-service` consumes & stores a notification
10. **Circuit breaker** — Stop `course-service`, call `GET /api/students/{id}/details`, observe fallback response & Actuator state (`CLOSED` → `OPEN` → `HALF_OPEN`)
11. **GitHub repository** — Clean `WTN_Phase2_RollNumber` structure
12. **Testing & documentation** — JUnit 5 + Mockito + MockMvc tests, OpenAPI docs, Postman collection
