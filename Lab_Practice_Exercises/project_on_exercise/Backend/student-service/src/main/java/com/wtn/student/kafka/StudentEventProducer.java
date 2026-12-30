package com.wtn.student.kafka;

import com.wtn.student.event.StudentEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Component
public class StudentEventProducer {

    public static final String TOPIC = "student-events";
    private static final Logger log = LoggerFactory.getLogger(StudentEventProducer.class);

    private final KafkaTemplate<String, StudentEvent> kafkaTemplate;

    public StudentEventProducer(KafkaTemplate<String, StudentEvent> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    public void publishStudentEvent(StudentEvent event) {
        try {
            kafkaTemplate.send(TOPIC, String.valueOf(event.studentId()), event);
            log.info("Published Kafka event [{}] for studentId={}", event.eventType(), event.studentId());
        } catch (Exception ex) {
            log.warn("Could not publish Kafka event (broker unavailable?): {}", ex.getMessage());
        }
    }
}
