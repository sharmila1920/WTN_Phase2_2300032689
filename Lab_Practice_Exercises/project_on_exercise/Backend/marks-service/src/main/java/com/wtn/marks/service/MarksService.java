package com.wtn.marks.service;

import com.wtn.marks.entity.EventNotification;
import com.wtn.marks.entity.Marks;
import com.wtn.marks.repository.EventNotificationRepository;
import com.wtn.marks.repository.MarksRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class MarksService {

    private final MarksRepository marksRepository;
    private final EventNotificationRepository notificationRepository;

    public MarksService(MarksRepository marksRepository, EventNotificationRepository notificationRepository) {
        this.marksRepository = marksRepository;
        this.notificationRepository = notificationRepository;
    }

    public List<Marks> getAllMarks() {
        return marksRepository.findAll();
    }

    public Marks getMarksById(Long id) {
        return marksRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Marks record not found: " + id));
    }

    public List<Marks> getMarksByStudent(Long studentId) {
        return marksRepository.findByStudentId(studentId);
    }

    public List<Marks> getMarksByCourse(String courseCode) {
        return marksRepository.findByCourseCodeIgnoreCase(courseCode);
    }

    public Marks addMarks(Marks marks) {
        computeResults(marks);
        return marksRepository.save(marks);
    }

    public Marks updateMarks(Long id, Marks updated) {
        Marks existing = getMarksById(id);
        existing.setStudentId(updated.getStudentId());
        existing.setStudentName(updated.getStudentName());
        existing.setCourseCode(updated.getCourseCode());
        existing.setCourseName(updated.getCourseName());
        existing.setSemester(updated.getSemester());
        existing.setInternalMarks(updated.getInternalMarks());
        existing.setExternalMarks(updated.getExternalMarks());
        computeResults(existing);
        return marksRepository.save(existing);
    }

    public void deleteMarks(Long id) {
        marksRepository.delete(getMarksById(id));
    }

    public List<EventNotification> getNotifications() {
        return notificationRepository.findAllByOrderByReceivedAtDesc();
    }

    void computeResults(Marks marks) {
        double total = marks.getInternalMarks() + marks.getExternalMarks();
        marks.setTotalMarks(total);
        marks.setGrade(calculateGrade(total));
        marks.setStatus(total >= 40.0 ? "PASS" : "FAIL");
    }

    private String calculateGrade(double total) {
        if (total >= 90) return "A+";
        if (total >= 80) return "A";
        if (total >= 70) return "B+";
        if (total >= 60) return "B";
        if (total >= 50) return "C";
        if (total >= 40) return "D";
        return "F";
    }
}
