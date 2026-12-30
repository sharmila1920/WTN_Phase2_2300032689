package com.wtn.student.event;

import java.time.LocalDateTime;

public record StudentEvent(
        String eventType,
        Long studentId,
        String studentName,
        String department,
        String email,
        LocalDateTime timestamp
) {}
