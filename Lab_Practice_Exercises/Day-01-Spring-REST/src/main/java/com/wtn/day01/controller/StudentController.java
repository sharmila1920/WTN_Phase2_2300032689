package com.wtn.day01.controller;

import com.wtn.day01.model.Student;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.concurrent.atomic.AtomicLong;

@RestController
@RequestMapping("/students")
public class StudentController {

    private final Map<Long, Student> store = new LinkedHashMap<>();
    private final AtomicLong idSeq = new AtomicLong(1);

    public StudentController() {
        createStudent(new Student(null, "Aarav Patel", "Computer Science", "aarav@uni.edu", 91.5));
        createStudent(new Student(null, "Diya Nair", "Information Technology", "diya@uni.edu", 86.0));
    }

    @GetMapping
    public List<Student> getAllStudents() {
        return new ArrayList<>(store.values());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Student> getStudentById(@PathVariable Long id) {
        Student student = store.get(id);
        return student != null ? ResponseEntity.ok(student) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<Student> createStudent(@RequestBody Student student) {
        Long id = idSeq.getAndIncrement();
        student.setStudentId(id);
        store.put(id, student);
        return ResponseEntity.status(HttpStatus.CREATED).body(student);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Student> updateStudent(@PathVariable Long id, @RequestBody Student updated) {
        if (!store.containsKey(id)) {
            return ResponseEntity.notFound().build();
        }
        updated.setStudentId(id);
        store.put(id, updated);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteStudent(@PathVariable Long id) {
        if (store.remove(id) == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(Map.of("message", "Deleted student " + id));
    }
}
