# Day 14 — Backend Mini Project – Student Management Microservices

## Exercise 14. Backend Mini Project – Student Management Microservices

In simple words: I bring the backend topics together in one application. The project contains separate services for students, courses and marks, along with service discovery, an API gateway, Kafka, database connectivity, API documentation and automated tests.

Recommended service layout:
```text
student-management/
  student-service/
  course-service/
  marks-service/
  eureka-server/
  api-gateway/
  database/
  postman/
  documentation/
```
Student Registration Service owns student records; Course Management Service owns courses; Marks Management Service owns marks. Eureka discovers services, Gateway routes external requests, Kafka carries registration events, Resilience4J provides fallback behavior, MySQL stores persistent data, Springdoc documents APIs, and JUnit/Mockito verify behavior.

Submission evidence: source code, GitHub repository, Postman collection, SQL scripts, architecture diagram, Swagger screenshot and test results.
