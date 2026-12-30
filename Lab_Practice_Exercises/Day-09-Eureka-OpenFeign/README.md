# Day 09 — Netflix OSS & Spring Cloud (Eureka, LoadBalancer, OpenFeign)

- **Eureka Discovery Server (`8761`)**: `Capstone_Project/Backend/eureka-server/`
- **Registered Clients**: `student-service`, `course-service`, `marks-service`, `api-gateway`
- **OpenFeign + Spring Cloud LoadBalancer**:
  - `CourseClient` (`@FeignClient(name = "course-service")`)
  - `MarksClient` (`@FeignClient(name = "marks-service")`)
  - Located in `Capstone_Project/Backend/student-service/src/main/java/com/wtn/student/client/`

Verify registered instances at `http://localhost:8761`.

## Exercise 9. Netflix OSS and Spring Cloud – Eureka and service communication

In simple words: I use Eureka as a service registry. Each microservice registers itself, and other services can discover it without depending on a fixed address. I also practise service-to-service communication using OpenFeign.

Create a Eureka Server project with Eureka Server dependency and enable it:
```java
@SpringBootApplication
@EnableEurekaServer
public class DiscoveryServerApplication {
    public static void main(String[] args) {
        SpringApplication.run(DiscoveryServerApplication.class, args);
    }
}
```
```properties
# Eureka server application.properties
server.port=8761
eureka.client.register-with-eureka=false
eureka.client.fetch-registry=false
```
In each client service, add Eureka Discovery Client and configure:
```properties
spring.application.name=student-service
server.port=8081
eureka.client.service-url.defaultZone=http://localhost:8761/eureka/
```
Use application names course-service and marks-service for the other applications and ports 8082 and 8083. Open http://localhost:8761 and verify all three services appear in the registry.

### OpenFeign communication
```java
@EnableFeignClients
@SpringBootApplication
public class StudentServiceApplication { }

@FeignClient(name = "course-service")
public interface CourseClient {
    @GetMapping("/courses/{id}")
    CourseDto getCourse(@PathVariable Long id);
}
```
Add the Spring Cloud OpenFeign starter and a compatible Spring Cloud release-train BOM. A load-balanced RestClient/WebClient can also use the registered service name when configured with Spring Cloud LoadBalancer.
