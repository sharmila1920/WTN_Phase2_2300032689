# Day 06 — API Documentation using OpenAPI (Swagger)

Integrates `springdoc-openapi-starter-webmvc-ui` (`2.5.0`) to document all `GET`, `POST`, `PUT`, and `DELETE` endpoints with `@Tag`, `@Operation`, descriptions, parameters, response codes, and JWT Bearer security schema.

## Swagger UI Endpoints
- Student Service: `http://localhost:8081/swagger-ui.html`
- Course Service: `http://localhost:8082/swagger-ui.html`
- Marks Service: `http://localhost:8083/swagger-ui.html`

See [`OpenApiConfig.java`](../../Capstone_Project/Backend/student-service/src/main/java/com/wtn/student/config/OpenApiConfig.java).

## Exercise 6. API Documentation using OpenAPI

In simple words: I document the REST endpoints so another developer can understand how to use them. The documentation explains each API, the information it accepts and the response it returns. I use Swagger UI to view and try the endpoints.

Add the Springdoc OpenAPI WebMVC UI starter dependency compatible with your Spring Boot 3 version. Then annotate controller methods:
```java
@Operation(summary = "Get all students", description = "Returns every registered student")
@ApiResponses({
  @ApiResponse(responseCode = "200", description = "Students returned successfully")
})
@GetMapping
public List<Student> getAll() { return service.findAll(); }

@Operation(summary = "Create a student")
@ApiResponse(responseCode = "201", description = "Student created")
@PostMapping
@ResponseStatus(HttpStatus.CREATED)
public Student create(@Valid @RequestBody Student student) {
    return service.save(student);
}
```
Open http://localhost:8080/swagger-ui/index.html. The OpenAPI JSON is normally available at /v3/api-docs. Document each GET, POST, PUT and DELETE operation, request body schema, path/query parameters and status codes. Execute sample requests in Swagger UI and verify the response.
