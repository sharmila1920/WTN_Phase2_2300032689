# Day 01 — Spring REST API Fundamentals

Implements CRUD REST endpoints for the `Student` model (`studentId`, `studentName`, `department`, `email`, `marks`).

## Endpoints
- `GET /students`
- `GET /students/{id}`
- `POST /students`
- `PUT /students/{id}`
- `DELETE /students/{id}`

## Run & Test
```bash
mvn spring-boot:run
```
Test all 5 endpoints with Postman against `http://localhost:8080/students`.

1. Spring REST API Fundamentals
In simple words: In this practical, I create a basic Student Management REST application. I define the student details and write API methods to add, view, update and delete student records. I then test each API in Postman to check that the application responds correctly.
Objective: Create a Spring Boot REST application that performs CRUD operations on student records.
Project setup
•	Create a Maven project using Spring Initializr with Spring Web, Validation and Spring Boot DevTools (optional).
•	Create package com.example.student and keep the model, controller and service classes in this package or its subpackages.
•	Run the application and verify that the embedded server starts, normally on port 8080.
Student model
package com.example.student.model;
 
public class Student {
    private Long studentId;
    private String studentName;
    private String department;
    private String email;
    private double marks;
 
    public Student() {}
    public Student(Long studentId, String studentName, String department,
                   String email, double marks) {
        this.studentId = studentId;
        this.studentName = studentName;
        this.department = department;
        this.email = email;
        this.marks = marks;
    }
    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }
    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public double getMarks() { return marks; }
    public void setMarks(double marks) { this.marks = marks; }
}
Controller with in-memory CRUD
package com.example.student.controller;
 
import com.example.student.model.Student;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
 
@RestController
@RequestMapping("/students")
@CrossOrigin(origins = "*") // restrict to the frontend origin in production
public class StudentController {
    private final Map<Long, Student> students = new ConcurrentHashMap<>();
    private final AtomicLong sequence = new AtomicLong(100);
 
    @GetMapping
    public List<Student> getAll() {
        return new ArrayList<>(students.values());
    }
 
    @GetMapping("/{id}")
    public Student getOne(@PathVariable Long id) {
        Student s = students.get(id);
        if (s == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found");
        return s;
    }
 
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Student create(@RequestBody Student student) {
        long id = sequence.incrementAndGet();
        student.setStudentId(id);
        students.put(id, student);
        return student;
    }
 
    @PutMapping("/{id}")
    public Student update(@PathVariable Long id, @RequestBody Student input) {
        if (!students.containsKey(id))
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found");
        input.setStudentId(id);
        students.put(id, input);
        return input;
    }
 
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        if (students.remove(id) == null)
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found");
    }
}
Postman test cases
Method	URL	Request body	Expected result
POST	http://localhost:8080/students	{"studentName":"Anu","department":"CSE","email":"anu@example.com","marks":88}	201 Created; student with generated ID
GET	http://localhost:8080/students	—	200 OK; list of students
GET	http://localhost:8080/students/101	—	200 OK or 404 if ID does not exist
PUT	http://localhost:8080/students/101	{"studentName":"Anu K","department":"CSE","email":"anu@example.com","marks":91}	200 OK; updated student
DELETE	http://localhost:8080/students/101	—	204 No Content
The in-memory version is for learning REST methods. Data is lost when the application restarts. The next exercise replaces this storage with MySQL and JPA.

