package com.wtn.marks.kafka;

import com.wtn.marks.entity.EventNotification;
import com.wtn.marks.event.StudentEvent;
import com.wtn.marks.repository.EventNotificationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

/**
 * Consumes student lifecycle events from Kafka topic 'student-events'
 * and persists notification records for faculty & administrators.
 */
@Component
public class StudentEventConsumer {

    private static final Logger log = LoggerFactory.getLogger(StudentEventConsumer.class);

    private final EventNotificationRepository notificationRepository;

    public StudentEventConsumer(EventNotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @KafkaListener(topics = "student-events", groupId = "marks-service-group")
    public void consumeStudentEvent(StudentEvent event) {
        String message = String.format("Event [%s]: %s (%s) — Ready for marks onboarding.",
                event.getEventType(), event.getStudentName(), event.getDepartment());
        log.info("Kafka event received -> {}", message);

        EventNotification notification = new EventNotification(
                event.getEventType() != null ? event.getEventType() : "STUDENT_REGISTERED",
                event.getStudentId(),
                event.getStudentName(),
                event.getDepartment(),
                message
        );
        notificationRepository.save(notification);
    }
}
