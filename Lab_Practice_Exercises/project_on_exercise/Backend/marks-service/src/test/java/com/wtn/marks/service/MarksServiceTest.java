package com.wtn.marks.service;

import com.wtn.marks.entity.Marks;
import com.wtn.marks.repository.EventNotificationRepository;
import com.wtn.marks.repository.MarksRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MarksServiceTest {

    @Mock
    private MarksRepository marksRepository;

    @Mock
    private EventNotificationRepository notificationRepository;

    @InjectMocks
    private MarksService marksService;

    @Test
    void addMarks_computesTotalGradeAndPass() {
        Marks m = new Marks();
        m.setStudentId(1L);
        m.setStudentName("Aarav Patel");
        m.setCourseCode("CS301");
        m.setCourseName("Spring Boot");
        m.setSemester(6);
        m.setInternalMarks(38.0);
        m.setExternalMarks(55.0);

        when(marksRepository.save(any(Marks.class))).thenAnswer(inv -> inv.getArgument(0));

        Marks saved = marksService.addMarks(m);
        assertEquals(93.0, saved.getTotalMarks());
        assertEquals("A+", saved.getGrade());
        assertEquals("PASS", saved.getStatus());
        verify(marksRepository).save(m);
    }

    @Test
    void addMarks_setsFailWhenBelow40() {
        Marks m = new Marks();
        m.setInternalMarks(12.0);
        m.setExternalMarks(20.0);

        marksService.computeResults(m);
        assertEquals("F", m.getGrade());
        assertEquals("FAIL", m.getStatus());
    }
}
