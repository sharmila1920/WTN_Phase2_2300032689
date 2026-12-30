package com.wtn.student.service;

import com.wtn.student.entity.Student;
import com.wtn.student.event.StudentEvent;
import com.wtn.student.exception.DuplicateStudentException;
import com.wtn.student.exception.InvalidMarksException;
import com.wtn.student.exception.StudentNotFoundException;
import com.wtn.student.kafka.StudentEventProducer;
import com.wtn.student.repository.StudentRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final StudentEventProducer eventProducer;
    private final StudentIntegrationService integrationService;

    public StudentService(StudentRepository studentRepository,
                          StudentEventProducer eventProducer,
                          StudentIntegrationService integrationService) {
        this.studentRepository = studentRepository;
        this.eventProducer = eventProducer;
        this.integrationService = integrationService;
    }

    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    public Page<Student> getStudentsPaged(int page, int size, String sortBy, String direction) {
        Sort sort = "desc".equalsIgnoreCase(direction)
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        return studentRepository.findAll(pageable);
    }

    public Student getStudentById(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new StudentNotFoundException("Student not found with ID: " + id));
    }

    public Map<String, Object> getStudentFullDetails(Long id) {
        Student student = getStudentById(id);
        Map<String, Object> response = new HashMap<>();
        response.put("student", student);
        response.put("courses", integrationService.fetchCourses(student.getDepartment()));
        response.put("marks", integrationService.fetchMarks(student.getStudentId()));
        return response;
    }

    public List<Student> getStudentsByDepartment(String department) {
        return studentRepository.findByDepartmentIgnoreCase(department);
    }

    public List<Student> searchStudents(String keyword) {
        return studentRepository.searchByKeyword(keyword);
    }

    public List<Student> getTopPerformers(Double minMarks) {
        return studentRepository.findTopPerformers(minMarks);
    }

    @Transactional
    public Student createStudent(Student student) {
        validateMarks(student.getMarks());
        if (studentRepository.existsByEmailIgnoreCase(student.getEmail())) {
            throw new DuplicateStudentException("Student already exists with email: " + student.getEmail());
        }
        if (studentRepository.existsByRollNumberIgnoreCase(student.getRollNumber())) {
            throw new DuplicateStudentException("Student already exists with roll number: " + student.getRollNumber());
        }
        Student saved = studentRepository.save(student);
        eventProducer.publishStudentEvent(new StudentEvent(
                "STUDENT_REGISTERED",
                saved.getStudentId(),
                saved.getStudentName(),
                saved.getDepartment(),
                saved.getEmail(),
                LocalDateTime.now()
        ));
        return saved;
    }

    @Transactional
    public Student updateStudent(Long id, Student updated) {
        validateMarks(updated.getMarks());
        Student existing = getStudentById(id);
        existing.setRollNumber(updated.getRollNumber());
        existing.setStudentName(updated.getStudentName());
        existing.setDepartment(updated.getDepartment());
        existing.setEmail(updated.getEmail());
        existing.setPhone(updated.getPhone());
        existing.setGender(updated.getGender());
        existing.setMarks(updated.getMarks());
        return studentRepository.save(existing);
    }

    @Transactional
    public void deleteStudent(Long id) {
        Student existing = getStudentById(id);
        studentRepository.delete(existing);
    }

    private void validateMarks(Double marks) {
        if (marks == null || marks < 0 || marks > 100) {
            throw new InvalidMarksException("Marks must be between 0 and 100");
        }
    }
}
