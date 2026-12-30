package com.wtn.marks.controller;

import com.wtn.marks.entity.EventNotification;
import com.wtn.marks.entity.Marks;
import com.wtn.marks.service.MarksService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/marks")
@Tag(name = "Marks Management", description = "Marks CRUD, Grade Calculation & Kafka Event Notifications")
public class MarksController {

    private final MarksService marksService;

    public MarksController(MarksService marksService) {
        this.marksService = marksService;
    }

    @GetMapping
    @Operation(summary = "Get all marks records")
    public List<Marks> getAllMarks() {
        return marksService.getAllMarks();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get marks record by ID")
    public Marks getMarksById(@PathVariable Long id) {
        return marksService.getMarksById(id);
    }

    @GetMapping("/student/{studentId}")
    @Operation(summary = "Get marks records for a student")
    public List<Marks> getMarksByStudent(@PathVariable Long studentId) {
        return marksService.getMarksByStudent(studentId);
    }

    @GetMapping("/course/{courseCode}")
    @Operation(summary = "Get marks records for a course")
    public List<Marks> getMarksByCourse(@PathVariable String courseCode) {
        return marksService.getMarksByCourse(courseCode);
    }

    @PostMapping
    @Operation(summary = "Create marks entry and compute grade/status")
    public ResponseEntity<Marks> addMarks(@Valid @RequestBody Marks marks) {
        return ResponseEntity.status(HttpStatus.CREATED).body(marksService.addMarks(marks));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update marks entry and recompute grade/status")
    public Marks updateMarks(@PathVariable Long id, @Valid @RequestBody Marks marks) {
        return marksService.updateMarks(id, marks);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete marks entry")
    public Map<String, String> deleteMarks(@PathVariable Long id) {
        marksService.deleteMarks(id);
        return Map.of("message", "Marks record deleted successfully");
    }

    @GetMapping("/notifications")
    @Operation(summary = "Get student registration notifications consumed from Kafka")
    public List<EventNotification> getNotifications() {
        return marksService.getNotifications();
    }
}
