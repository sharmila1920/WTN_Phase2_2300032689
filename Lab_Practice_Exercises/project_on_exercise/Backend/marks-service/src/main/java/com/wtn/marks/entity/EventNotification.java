package com.wtn.marks.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "event_notifications")
public class EventNotification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "notification_id")
    private Long notificationId;

    @Column(name = "event_type", nullable = false, length = 60)
    private String eventType;

    @Column(name = "student_id")
    private Long studentId;

    @Column(name = "student_name", length = 100)
    private String studentName;

    @Column(length = 80)
    private String department;

    @Column(nullable = false, length = 500)
    private String message;

    @Column(name = "received_at", updatable = false)
    private LocalDateTime receivedAt = LocalDateTime.now();

    public EventNotification() {}

    public EventNotification(String eventType, Long studentId, String studentName, String department, String message) {
        this.eventType = eventType;
        this.studentId = studentId;
        this.studentName = studentName;
        this.department = department;
        this.message = message;
    }

    public Long getNotificationId() { return notificationId; }
    public void setNotificationId(Long notificationId) { this.notificationId = notificationId; }
    public String getEventType() { return eventType; }
    public void setEventType(String eventType) { this.eventType = eventType; }
    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }
    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public LocalDateTime getReceivedAt() { return receivedAt; }
    public void setReceivedAt(LocalDateTime receivedAt) { this.receivedAt = receivedAt; }
}
