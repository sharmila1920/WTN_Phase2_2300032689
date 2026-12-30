package com.wtn.course.controller;

import com.wtn.course.entity.Course;
import com.wtn.course.service.CourseService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/courses")
@Tag(name = "Course Management", description = "CRUD APIs for Course Catalog")
public class CourseController {

    private final CourseService courseService;

    public CourseController(CourseService courseService) {
        this.courseService = courseService;
    }

    @GetMapping
    @Operation(summary = "Get all courses")
    public List<Course> getAllCourses() {
        return courseService.getAllCourses();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get course by ID")
    public Course getCourseById(@PathVariable Long id) {
        return courseService.getCourseById(id);
    }

    @GetMapping("/code/{courseCode}")
    @Operation(summary = "Get course by course code")
    public Course getCourseByCode(@PathVariable String courseCode) {
        return courseService.getCourseByCode(courseCode);
    }

    @GetMapping("/department/{department}")
    @Operation(summary = "Get courses by department")
    public List<Course> getCoursesByDepartment(@PathVariable String department) {
        return courseService.getCoursesByDepartment(department);
    }

    @PostMapping
    @Operation(summary = "Create a new course")
    public ResponseEntity<Course> createCourse(@Valid @RequestBody Course course) {
        return ResponseEntity.status(HttpStatus.CREATED).body(courseService.createCourse(course));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an existing course")
    public Course updateCourse(@PathVariable Long id, @Valid @RequestBody Course course) {
        return courseService.updateCourse(id, course);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a course")
    public Map<String, String> deleteCourse(@PathVariable Long id) {
        courseService.deleteCourse(id);
        return Map.of("message", "Course deleted successfully");
    }
}
