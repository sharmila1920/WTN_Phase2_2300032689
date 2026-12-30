# Day 10 — Spring Cloud Gateway

Routes all external traffic through **Port 8080** using Eureka service discovery (`lb://`):
- `/api/auth/**` → `lb://STUDENT-SERVICE`
- `/api/students/**` → `lb://STUDENT-SERVICE`
- `/api/courses/**` → `lb://COURSE-SERVICE`
- `/api/marks/**` → `lb://MARKS-SERVICE`

See [`application.yml`](../../Capstone_Project/Backend/api-gateway/src/main/resources/application.yml) and [`JwtAuthenticationGlobalFilter.java`](../../Capstone_Project/Backend/api-gateway/src/main/java/com/wtn/gateway/filter/JwtAuthenticationGlobalFilter.java).

## Direct Access vs Gateway Access
| Direct Service Access | API Gateway Access |
|----------------------|-------------------|
| Client knows multiple ports (8081, 8082, 8083) | Single entry point (`http://localhost:8080`) |
| CORS & JWT duplicated per service | Centralized CORS & JWT validation |
| Tight coupling to host/port | Dynamic load-balanced routing via Eureka |

## Exercise 10. Spring Cloud Gateway

In simple words: I create one entry point for requests to the microservices. The gateway checks the request path and forwards it to the correct service. This makes it easier for the frontend to communicate with the backend.

```yaml
spring:
  application:
    name: api-gateway
  cloud:
    gateway:
      routes:
        - id: student-route
          uri: lb://student-service
          predicates:
            - Path=/api/students/**
          filters:
            - StripPrefix=1
        - id: course-route
          uri: lb://course-service
          predicates:
            - Path=/api/courses/**
          filters:
            - StripPrefix=1
        - id: marks-route
          uri: lb://marks-service
          predicates:
            - Path=/api/marks/**
          filters:
            - StripPrefix=1
eureka:
  client:
    service-url:
      defaultZone: http://localhost:8761/eureka/
server:
  port: 8080
```
With StripPrefix=1, /api/students/5 is forwarded to the Student Service as /students/5. Direct access calls port 8081/8082/8083. Gateway access calls port 8080 and centralizes routing, cross-cutting filters and policy. Verify the paths using Postman.
