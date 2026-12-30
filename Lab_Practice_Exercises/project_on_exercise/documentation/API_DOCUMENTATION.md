# REST API Documentation — Student Management Microservices

Base URL (via **API Gateway**): `http://localhost:8080`

Authentication Header for protected endpoints:
```
Authorization: Bearer <JWT_TOKEN>
```

---

## 1. Authentication APIs (`student-service` via Gateway)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/api/auth/register` | Public | Register a new user (`STUDENT` / `FACULTY` / `ADMIN`) |
| `POST` | `/api/auth/login` | Public | Authenticate user and receive JWT token |

### Login Request Example
```json
{
  "username": "admin",
  "password": "Admin@123"
}
```

### Login Response Example (`200 OK`)
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "tokenType": "Bearer",
  "username": "admin",
  "email": "admin@university.edu",
  "fullName": "System Administrator",
  "role": "ADMIN"
}
```

---

## 2. Student Service APIs (`8081` / `/api/students/**`)

| Method | Endpoint | Roles | Description |
|--------|----------|-------|-------------|
| `GET` | `/api/students` | ADMIN, FACULTY, STUDENT | List all students |
| `GET` | `/api/students/paged?page=0&size=5&sortBy=studentName&direction=asc` | ADMIN, FACULTY, STUDENT | Paginated & sorted student list |
| `GET` | `/api/students/{id}` | ADMIN, FACULTY, STUDENT | Get student by ID |
| `GET` | `/api/students/{id}/details` | ADMIN, FACULTY, STUDENT | Aggregated Student + Courses + Marks (OpenFeign + **Resilience4J**) |
| `GET` | `/api/students/department/{dept}` | ADMIN, FACULTY, STUDENT | Filter students by department |
| `GET` | `/api/students/search?keyword=aarav` | ADMIN, FACULTY, STUDENT | Search by name, roll number, or email |
| `GET` | `/api/students/top-performers?minMarks=80` | ADMIN, FACULTY, STUDENT | Custom JPQL query for high scorers |
| `POST` | `/api/students` | ADMIN, FACULTY | Create student & publish Kafka `student-events` |
| `PUT` | `/api/students/{id}` | ADMIN, FACULTY | Update student details |
| `DELETE` | `/api/students/{id}` | ADMIN | Delete student |

---

## 3. Course Service APIs (`8082` / `/api/courses/**`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/courses` | Authenticated | List all courses |
| `GET` | `/api/courses/{id}` | Authenticated | Get course by ID |
| `GET` | `/api/courses/code/{courseCode}` | Authenticated | Get course by code (e.g., `CS301`) |
| `GET` | `/api/courses/department/{dept}` | Authenticated | Filter courses by department |
| `POST` | `/api/courses` | ADMIN / Authenticated | Create a new course |
| `PUT` | `/api/courses/{id}` | ADMIN / Authenticated | Update a course |
| `DELETE` | `/api/courses/{id}` | ADMIN / Authenticated | Delete a course |

---

## 4. Marks & Notification APIs (`8083` / `/api/marks/**`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/marks` | Authenticated | List all marks records |
| `GET` | `/api/marks/{id}` | Authenticated | Get marks record by ID |
| `GET` | `/api/marks/student/{studentId}` | Authenticated | Get all marks for a specific student |
| `GET` | `/api/marks/course/{courseCode}` | Authenticated | Get marks for a course |
| `POST` | `/api/marks` | ADMIN, FACULTY | Record marks (auto-calculates total, grade, PASS/FAIL) |
| `PUT` | `/api/marks/{id}` | ADMIN, FACULTY | Update marks entry |
| `DELETE` | `/api/marks/{id}` | ADMIN | Delete marks entry |
| `GET` | `/api/marks/notifications` | Authenticated | List Kafka-consumed `student-events` notifications |

---

## 5. Swagger / OpenAPI URLs

- Student Service: `http://localhost:8081/swagger-ui.html`
- Course Service: `http://localhost:8082/swagger-ui.html`
- Marks Service: `http://localhost:8083/swagger-ui.html`
- Eureka Dashboard: `http://localhost:8761`
- Circuit Breaker Actuator: `http://localhost:8081/actuator/circuitbreakers`
