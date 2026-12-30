# Day 08 — Convert Monolith into Microservices

Splits the Student Management monolith into 3 independent Spring Boot applications with separate databases:

| Microservice | Port | Database | Location |
|--------------|------|----------|----------|
| Student Service | `8081` | `student_db` | `Capstone_Project/Backend/student-service/` |
| Course Service  | `8082` | `course_db`  | `Capstone_Project/Backend/course-service/` |
| Marks Service   | `8083` | `marks_db`   | `Capstone_Project/Backend/marks-service/` |

Each service has its own `pom.xml`, `application.yml`, entity layer, repository, service, and REST controller.

## Exercise 8. Convert Monolith into Microservices

In simple words: I separate the application into Student, Course and Marks services. Each service has its own responsibility and REST endpoints. I test the services separately so that a problem in one module is easier to identify.

| Service | Port | Responsibilities |
|---|---|---|
| Student Service | 8081 | Register, view, update and delete students |
| Course Service | 8082 | Create and manage courses |
| Marks Service | 8083 | Record and retrieve student marks |

Create three independent Spring Boot projects. Each project has its own controller, service, repository, model and configuration. Configure separate databases or schemas where possible. Test each service directly in Postman, for example GET http://localhost:8081/students. Avoid sharing JPA entities between services; exchange IDs and DTOs instead.
