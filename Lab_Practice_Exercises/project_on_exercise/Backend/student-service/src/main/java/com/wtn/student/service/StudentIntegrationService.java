package com.wtn.student.service;

import com.wtn.student.client.CourseClient;
import com.wtn.student.client.MarksClient;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

/**
 * Isolates inter-service OpenFeign calls behind Resilience4J Circuit Breakers
 * so that outages in course-service or marks-service return graceful fallbacks.
 */
@Service
public class StudentIntegrationService {

    private static final Logger log = LoggerFactory.getLogger(StudentIntegrationService.class);

    private final CourseClient courseClient;
    private final MarksClient marksClient;

    public StudentIntegrationService(CourseClient courseClient, MarksClient marksClient) {
        this.courseClient = courseClient;
        this.marksClient = marksClient;
    }

    @CircuitBreaker(name = "courseService", fallbackMethod = "courseFallback")
    public List<Map<String, Object>> fetchCourses(String department) {
        return courseClient.getCoursesByDepartment(department);
    }

    public List<Map<String, Object>> courseFallback(String department, Throwable ex) {
        log.warn("Circuit Breaker fallback for course-service (dept={}): {}", department, ex.getMessage());
        return List.of(Map.of(
                "fallback", true,
                "courseCode", "N/A",
                "courseName", "Course Service temporarily unavailable (Circuit Breaker Fallback)",
                "department", department
        ));
    }

    @CircuitBreaker(name = "marksService", fallbackMethod = "marksFallback")
    public List<Map<String, Object>> fetchMarks(Long studentId) {
        return marksClient.getMarksByStudent(studentId);
    }

    public List<Map<String, Object>> marksFallback(Long studentId, Throwable ex) {
        log.warn("Circuit Breaker fallback for marks-service (studentId={}): {}", studentId, ex.getMessage());
        return List.of(Map.of(
                "fallback", true,
                "message", "Marks Service temporarily unavailable (Circuit Breaker Fallback)",
                "studentId", studentId
        ));
    }
}
