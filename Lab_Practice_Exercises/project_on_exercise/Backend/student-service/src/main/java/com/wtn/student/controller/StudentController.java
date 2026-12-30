package com.wtn.student.controller;

import com.wtn.student.entity.Student;
import com.wtn.student.service.StudentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/students")
@Tag(name = "Student Management", description = "Student CRUD, Pagination, Search, Feign Aggregation & Kafka Producer")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @GetMapping
    @Operation(summary = "Get all students")
    public List<Student> getAllStudents() {
        return studentService.getAllStudents();
    }

    @GetMapping("/paged")
    @Operation(summary = "Get paginated and sorted students")
    public Page<Student> getStudentsPaged(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size,
            @RequestParam(defaultValue = "studentName") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {
        return studentService.getStudentsPaged(page, size, sortBy, direction);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get student by ID")
    public Student getStudentById(@PathVariable Long id) {
        return studentService.getStudentById(id);
    }

    @GetMapping("/{id}/details")
    @Operation(summary = "Get student combined with courses and marks (OpenFeign + Resilience4J)")
    public Map<String, Object> getStudentFullDetails(@PathVariable Long id) {
        return studentService.getStudentFullDetails(id);
    }

    @GetMapping("/department/{department}")
    @Operation(summary = "Filter students by department")
    public List<Student> getByDepartment(@PathVariable String department) {
        return studentService.getStudentsByDepartment(department);
    }

    @GetMapping("/search")
    @Operation(summary = "Search students by name, roll number or email")
    public List<Student> searchStudents(@RequestParam String keyword) {
        return studentService.searchStudents(keyword);
    }

    @GetMapping("/top-performers")
    @Operation(summary = "Find students scoring at or above minMarks using JPQL")
    public List<Student> getTopPerformers(@RequestParam(defaultValue = "80") Double minMarks) {
        return studentService.getTopPerformers(minMarks);
    }

    @PostMapping
    @Operation(summary = "Create student and publish STUDENT_REGISTERED Kafka event")
    public ResponseEntity<Student> createStudent(@Valid @RequestBody Student student) {
        return ResponseEntity.status(HttpStatus.CREATED).body(studentService.createStudent(student));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update student details")
    public Student updateStudent(@PathVariable Long id, @Valid @RequestBody Student student) {
        return studentService.updateStudent(id, student);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete student (ADMIN only)")
    public Map<String, String> deleteStudent(@PathVariable Long id) {
        studentService.deleteStudent(id);
        return Map.of("message", "Student deleted successfully");
    }
}
