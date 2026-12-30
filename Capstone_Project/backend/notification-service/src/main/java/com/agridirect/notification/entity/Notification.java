package com.agridirect.notification.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "notifications")
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long userId;

    @Column(nullable = false, length = 30)
    private String type; // ORDER, PAYMENT, TRACKING, INVENTORY, WELCOME

    @Column(nullable = false, length = 180)
    private String title;

    @Column(nullable = false, length = 600)
    private String message;

    @Column(nullable = false)
    private boolean readFlag = false;

    @Column(length = 40)
    private String source = "KAFKA"; // KAFKA or REST

    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    public Notification() {
    }

    public Notification(Long userId, String type, String title, String message, String source) {
        this.userId = userId;
        this.type = type;
        this.title = title;
        this.message = message;
        this.source = source;
        this.readFlag = false;
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public String getType() { return type; }
    public String getTitle() { return title; }
    public String getMessage() { return message; }
    public boolean isReadFlag() { return readFlag; }
    public void setReadFlag(boolean readFlag) { this.readFlag = readFlag; }
    public String getSource() { return source; }
    public Instant getCreatedAt() { return createdAt; }
}
