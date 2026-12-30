package com.wtn.student.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.wtn.student.entity.Student;
import com.wtn.student.exception.StudentNotFoundException;
import com.wtn.student.security.CustomUserDetailsService;
import com.wtn.student.security.JwtAuthenticationFilter;
import com.wtn.student.security.JwtService;
import com.wtn.student.service.StudentService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(StudentController.class)
@AutoConfigureMockMvc(addFilters = false)
class StudentControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private StudentService studentService;

    @MockBean
    private JwtAuthenticationFilter jwtAuthenticationFilter;

    @MockBean
    private JwtService jwtService;

    @MockBean
    private CustomUserDetailsService userDetailsService;

    @Test
    void getAllStudents_returns200() throws Exception {
        Student s = new Student(1L, "WTN001", "Aarav Patel", "CS", "aarav@uni.edu", 90.0);
        when(studentService.getAllStudents()).thenReturn(List.of(s));

        mockMvc.perform(get("/api/students"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].studentName").value("Aarav Patel"));
    }

    @Test
    void getStudentById_notFoundReturns404() throws Exception {
        when(studentService.getStudentById(999L)).thenThrow(new StudentNotFoundException("Not found"));

        mockMvc.perform(get("/api/students/999"))
                .andExpect(status().isNotFound());
    }

    @Test
    void createStudent_validPayloadReturns201() throws Exception {
        Student s = new Student(1L, "WTN001", "Aarav Patel", "CS", "aarav@uni.edu", 90.0);
        when(studentService.createStudent(any(Student.class))).thenReturn(s);

        mockMvc.perform(post("/api/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(s)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.email").value("aarav@uni.edu"));
    }
}
