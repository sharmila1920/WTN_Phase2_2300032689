# Day 11 — Circuit Breaker using Resilience4J

Configured inside `student-service` (`Capstone_Project/Backend/student-service/src/main/resources/application.yml`) and implemented in `StudentIntegrationService.java`.

## Parameters
- `slidingWindowSize`: `5`
- `minimumNumberOfCalls`: `3`
- `failureRateThreshold`: `50%`
- `waitDurationInOpenState`: `10s`
- `permittedNumberOfCallsInHalfOpenState`: `2`

## How to Simulate & Observe States
1. Start all services and call `GET http://localhost:8080/api/students/1/details` → **CLOSED** (normal courses returned).
2. Stop `course-service`.
3. Call `GET http://localhost:8080/api/students/1/details` 3+ times → fallback JSON returned, breaker transitions **CLOSED → OPEN**.
4. Inspect `http://localhost:8081/actuator/circuitbreakers` to see state (`OPEN`).
5. Wait 10 seconds → state transitions to **HALF_OPEN**.
6. Restart `course-service` and call endpoint twice → state returns to **CLOSED**.

## Exercise 11. Circuit Breaker using Resilience4J

In simple words: I add a circuit breaker to handle situations where another service is unavailable. When failures cross the configured limit, the circuit breaker temporarily stops sending requests and returns a fallback response. This helps prevent one failure from affecting the whole application.

```java
@CircuitBreaker(name = "courseService", fallbackMethod = "courseFallback")
public CourseDto getCourse(Long id) {
    return courseClient.getCourse(id);
}

public CourseDto courseFallback(Long id, Throwable error) {
    return new CourseDto(id, "Course service temporarily unavailable");
}
```
```properties
resilience4j.circuitbreaker.instances.courseService.sliding-window-size=5
resilience4j.circuitbreaker.instances.courseService.failure-rate-threshold=50
resilience4j.circuitbreaker.instances.courseService.wait-duration-in-open-state=10s
resilience4j.circuitbreaker.instances.courseService.permitted-number-of-calls-in-half-open-state=2
```
CLOSED: calls pass through and failures are measured. OPEN: calls are rejected quickly and fallback is returned. HALF_OPEN: a limited number of trial calls are allowed; success closes the circuit and repeated failure opens it again. Stop Course Service or make it return errors to simulate failure. The fallback method must have the same parameters as the protected method plus a final Throwable or Exception parameter.
