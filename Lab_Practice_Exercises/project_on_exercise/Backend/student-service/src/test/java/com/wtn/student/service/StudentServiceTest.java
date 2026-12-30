package com.wtn.student.service;

import com.wtn.student.entity.Student;
import com.wtn.student.event.StudentEvent;
import com.wtn.student.exception.DuplicateStudentException;
import com.wtn.student.exception.StudentNotFoundException;
import com.wtn.student.kafka.StudentEventProducer;
import com.wtn.student.repository.StudentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class StudentServiceTest {

    @Mock
    private StudentRepository studentRepository;

    @Mock
    private StudentEventProducer eventProducer;

    @Mock
    private StudentIntegrationService integrationService;

    @InjectMocks
    private StudentService studentService;

    private Student sampleStudent;

    @BeforeEach
    void setUp() {
        sampleStudent = new Student(1L, "WTN2026001", "Aarav Patel",
                "Computer Science", "aarav@university.edu", 92.5);
    }

    @Test
    void createStudent_savesAndPublishesKafkaEvent() {
        when(studentRepository.existsByEmailIgnoreCase(sampleStudent.getEmail())).thenReturn(false);
        when(studentRepository.existsByRollNumberIgnoreCase(sampleStudent.getRollNumber())).thenReturn(false);
        when(studentRepository.save(any(Student.class))).thenReturn(sampleStudent);

        Student result = studentService.createStudent(sampleStudent);

        assertEquals("Aarav Patel", result.getStudentName());
        verify(studentRepository).save(sampleStudent);
        verify(eventProducer).publishStudentEvent(any(StudentEvent.class));
    }

    @Test
    void createStudent_duplicateEmailThrowsConflict() {
        when(studentRepository.existsByEmailIgnoreCase(sampleStudent.getEmail())).thenReturn(true);
        assertThrows(DuplicateStudentException.class, () -> studentService.createStudent(sampleStudent));
        verify(studentRepository, never()).save(any());
    }

    @Test
    void getStudentById_returnsStudent() {
        when(studentRepository.findById(1L)).thenReturn(Optional.of(sampleStudent));
        Student found = studentService.getStudentById(1L);
        assertEquals("WTN2026001", found.getRollNumber());
    }

    @Test
    void getStudentById_throwsWhenMissing() {
        when(studentRepository.findById(99L)).thenReturn(Optional.empty());
        assertThrows(StudentNotFoundException.class, () -> studentService.getStudentById(99L));
    }

    @Test
    void deleteStudent_removesExistingStudent() {
        when(studentRepository.findById(1L)).thenReturn(Optional.of(sampleStudent));
        studentService.deleteStudent(1L);
        verify(studentRepository).delete(sampleStudent);
    }
}
