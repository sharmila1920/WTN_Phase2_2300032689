# GenAI Evaluation & Backend Engineering Log

Documents the **GenAI and Backend Evaluation** exercises (PDF pages 6 & 18):

---

## 1. GenAI-Generated REST API Test Cases

| Test ID | Endpoint | Scenario | Input | Expected Status | Expected Outcome |
|---------|----------|----------|-------|-----------------|------------------|
| TC-01 | `POST /api/students` | Valid student creation | Valid name, unique roll & email, marks `88.5` | `201 Created` | Student persisted & Kafka event published |
| TC-02 | `POST /api/students` | Blank student name | `studentName: ""` | `400 Bad Request` | Validation error message on `studentName` |
| TC-03 | `POST /api/students` | Invalid email | `email: "not-an-email"` | `400 Bad Request` | Validation error message on `email` |
| TC-04 | `POST /api/students` | Marks out of range | `marks: 105` | `400 Bad Request` | `InvalidMarksException` / Bean Validation failure |
| TC-05 | `POST /api/students` | Duplicate email | Existing email | `409 Conflict` | `DuplicateStudentException` JSON body |
| TC-06 | `GET /api/students/9999` | Missing student ID | Non-existent ID | `404 Not Found` | `StudentNotFoundException` JSON body |
| TC-07 | `DELETE /api/students/1` | Unauthorized role | `STUDENT` JWT token | `403 Forbidden` | Spring Security denies deletion |
| TC-08 | `GET /api/students` | Missing JWT token | No `Authorization` header | `401 Unauthorized` | Rejected by JWT filter |

---

## 2. Exception Explanation & Debugging Guide

### Example Exception: `LazyInitializationException`
- **Message:** `org.hibernate.LazyInitializationException: could not initialize proxy - no Session`
- **Root Cause:** Accessing a `@ManyToMany` or `@OneToMany` lazy-loaded Hibernate collection outside an active `@Transactional` session (e.g., during JSON serialization inside a controller).
- **Debugging Steps:**
  1. Check the entity relationship fetch strategy (`FetchType.LAZY` is default for collections).
  2. Map entities to **DTOs** inside a `@Transactional(readOnly = true)` service method before returning from the controller.
  3. Alternatively, write a JPQL `JOIN FETCH` query in the repository when related data is always required.
  4. Never rely blindly on `spring.jpa.open-in-view=true` in production APIs.

### Example Exception: `FeignException$ServiceUnavailable`
- **Message:** `feign.FeignException$ServiceUnavailable: [503] Load balancer does not contain an instance for the service course-service`
- **Root Cause:** `course-service` is down or not yet registered with Eureka.
- **Debugging Steps:**
  1. Check Eureka Dashboard at `http://localhost:8761`.
  2. Confirm `course-service` `spring.application.name` matches `@FeignClient(name = "course-service")`.
  3. Wrap the Feign call with Resilience4J `@CircuitBreaker(name = "courseService", fallbackMethod = "...")` to degrade gracefully.

---

## 3. SQL Query Verification Summary

See `Capstone_Project/database/03_practice_queries.sql` for verified queries covering:
- Filtering & sorting (`ORDER BY marks DESC`)
- Aggregations (`GROUP BY department`, `AVG`, `MAX`, `MIN`)
- Multi-table joins (`students`, `departments`, `addresses`)
- Enrollment aggregation (`GROUP_CONCAT`)
- Pass-percentage calculation using `CASE WHEN`

---

## 4. Service Layer Code Review & Improvements Applied

Reviewed `StudentServiceImpl` for code quality, reliability, and maintainability:

| Finding | Improvement Applied |
|---------|---------------------|
| Entity returned directly from controller | Introduced dedicated `StudentRequest` / `StudentResponse` DTOs |
| Missing uniqueness check before save | Added `existsByEmail` / `existsByRollNumber` checks throwing `DuplicateStudentException` |
| Unbounded `findAll()` on large datasets | Added `Pageable` + `Sort` endpoint (`/api/students/paged`) |
| Coupling student creation to Kafka availability | Wrapped `kafkaTemplate.send(...)` with defensive try/catch logging so transient broker outages are reported cleanly |
| Repeated grading logic in `marks-service` | Centralized `calculateGrade()` and `determineStatus()` inside `MarksServiceImpl` |
| Hardcoded CORS per controller | Configured centralized CORS in `api-gateway` and `SecurityConfig` |
