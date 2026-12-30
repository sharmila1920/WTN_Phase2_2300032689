# Day 02 — Spring Data JPA and Database Connectivity

Connects Spring Boot to MySQL `studentdb` using `JpaRepository`.

## Custom Derived Query Methods
- `findByDepartment(String department)`
- `findByStudentName(String studentName)`
- `findByMarksGreaterThan(Double marks)`

Plus built-in `save()`, `findAll()`, `findById()`, and `deleteById()` operations.

## Exercise 2. Spring Data JPA and Database Connectivity

In simple words: Here, I connect the Spring Boot application to a MySQL database. Instead of keeping student records only in memory, I save them in database tables. I use an entity to represent a student and a repository to perform common database operations.

### Create database and configure connection
```sql
CREATE DATABASE studentdb;
```
```properties
# src/main/resources/application.properties
spring.datasource.url=jdbc:mysql://localhost:3306/studentdb
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
server.port=8080
```
Add dependencies: Spring Web, Spring Data JPA, MySQL Driver and Validation. Do not commit a real database password to GitHub; use environment variables or a local untracked configuration.

### Entity and repository
```java
package com.example.student.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

@Entity
@Table(name = "students")
public class Student {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long studentId;
    @NotBlank private String studentName;
    @NotBlank private String department;
    @Email @NotBlank private String email;
    @DecimalMin("0.0") @DecimalMax("100.0")
    private double marks;

    public Student() {}
    // Generate getters and setters for every field.
}
```
```java
package com.example.student.repository;

import com.example.student.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface StudentRepository extends JpaRepository<Student, Long> {
    List<Student> findByDepartment(String department);
    List<Student> findByStudentNameContainingIgnoreCase(String studentName);
    List<Student> findByMarksGreaterThan(double marks);
}
```

### Service and controller
```java
@Service
public class StudentService {
    private final StudentRepository repository;
    public StudentService(StudentRepository repository) { this.repository = repository; }

    public Student save(Student s) { return repository.save(s); }
    public List<Student> findAll() { return repository.findAll(); }
    public Optional<Student> findById(Long id) { return repository.findById(id); }
    public void deleteById(Long id) { repository.deleteById(id); }
    public List<Student> byDepartment(String d) { return repository.findByDepartment(d); }
    public List<Student> byName(String n) { return repository.findByStudentNameContainingIgnoreCase(n); }
    public List<Student> marksAbove(double m) { return repository.findByMarksGreaterThan(m); }
}
```
Expose these service methods through REST controller endpoints such as GET /students, POST /students, GET /students/{id}, DELETE /students/{id}, GET /students/department/{department}, GET /students/search?name=Anu and GET /students/marks-above?value=70.

### Verify records in MySQL
```sql
USE studentdb;
SELECT * FROM students;
SELECT * FROM students WHERE department = 'CSE';
SELECT * FROM students WHERE marks > 70;
```
Expected result: Hibernate creates/updates the students table (when ddl-auto=update is used), and saved API records are visible through SELECT queries.
