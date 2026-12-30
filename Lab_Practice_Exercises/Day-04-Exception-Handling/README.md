# Day 04 — Exception Handling and REST API Validation

Implements:
- Custom exceptions: `StudentNotFoundException`, `DuplicateStudentException`, `InvalidMarksException`
- Global handling via `@ControllerAdvice` and `@ExceptionHandler`
- Request validation using `@Valid`, `@NotBlank`, `@Email`, `@Min(0)`, `@Max(100)`

Also see production implementation in `Capstone_Project/Backend/student-service/src/main/java/com/wtn/student/exception/`.

## Exercise 4. Exception Handling and REST API Validation

In simple words: This practical makes the API safer and easier to use. I check incoming student details before saving them and return a clear error when something is wrong, such as a missing student, duplicate record, invalid email or marks outside the allowed range.

```java
public class StudentNotFoundException extends RuntimeException {
    public StudentNotFoundException(Long id) { super("Student not found: " + id); }
}
public class DuplicateStudentException extends RuntimeException {
    public DuplicateStudentException(String email) { super("Email already exists: " + email); }
}
public class InvalidMarksException extends RuntimeException {
    public InvalidMarksException() { super("Marks must be between 0 and 100"); }
}
@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(StudentNotFoundException.class)
    ResponseEntity<Map<String,String>> notFound(StudentNotFoundException ex) {
        return ResponseEntity.status(404).body(Map.of("error", ex.getMessage()));
    }
    @ExceptionHandler(DuplicateStudentException.class)
    ResponseEntity<Map<String,String>> duplicate(DuplicateStudentException ex) {
        return ResponseEntity.status(409).body(Map.of("error", ex.getMessage()));
    }
    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<Map<String,String>> invalid(MethodArgumentNotValidException ex) {
        String message = ex.getBindingResult().getFieldErrors().stream()
            .map(e -> e.getField() + ": " + e.getDefaultMessage())
            .findFirst().orElse("Invalid request");
        return ResponseEntity.badRequest().body(Map.of("error", message));
    }
}
```
Add @Valid before @RequestBody in POST and PUT methods. Put @NotBlank on studentName, @Email and @NotBlank on email, and @DecimalMin("0.0")/@DecimalMax("100.0") on marks. Check duplicate email in the service before saving; throw DuplicateStudentException when it already exists. Throw InvalidMarksException if marks are outside the allowed range when validation is performed manually.
