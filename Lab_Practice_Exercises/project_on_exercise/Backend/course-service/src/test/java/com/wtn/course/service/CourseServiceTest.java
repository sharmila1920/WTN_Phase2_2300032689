package com.wtn.course.service;

import com.wtn.course.entity.Course;
import com.wtn.course.repository.CourseRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CourseServiceTest {

    @Mock
    private CourseRepository courseRepository;

    @InjectMocks
    private CourseService courseService;

    @Test
    void createCourse_savesSuccessfully() {
        Course course = new Course(1L, "CS301", "Spring Boot", "Computer Science", 4, "Prof. Rao", "Desc", 60);
        when(courseRepository.existsByCourseCodeIgnoreCase("CS301")).thenReturn(false);
        when(courseRepository.save(any(Course.class))).thenReturn(course);

        Course saved = courseService.createCourse(course);
        assertEquals("CS301", saved.getCourseCode());
        verify(courseRepository).save(course);
    }

    @Test
    void getCourseById_throwsWhenMissing() {
        when(courseRepository.findById(99L)).thenReturn(Optional.empty());
        assertThrows(ResponseStatusException.class, () -> courseService.getCourseById(99L));
    }
}
