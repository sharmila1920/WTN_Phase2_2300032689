# Screenshots Checklist

Add your execution screenshots here before final GitHub submission:
1. `01_eureka_dashboard.png` — All services (`API-GATEWAY`, `STUDENT-SERVICE`, `COURSE-SERVICE`, `MARKS-SERVICE`) registered as UP
2. `02_swagger_ui.png` — OpenAPI documentation at `http://localhost:8081/swagger-ui.html`
3. `03_postman_jwt_login.png` — JWT token issued from `POST /api/auth/login`
4. `04_postman_crud.png` — Student CRUD via API Gateway (`8080`)
5. `05_kafka_notifications.png` — `STUDENT_REGISTERED` event consumed by `marks-service`
6. `06_circuit_breaker_fallback.png` — Resilience4J fallback when `course-service` is stopped
7. `07_react_login.png` — React Frontend login screen
8. `08_react_dashboard.png` — Dashboard with stats & recent records
9. `09_react_students_crud.png` — Students table, search, add/edit modal
10. `10_junit_tests_pass.png` — `mvn test` green output
