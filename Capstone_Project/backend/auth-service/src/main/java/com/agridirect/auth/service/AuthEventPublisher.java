package com.agridirect.auth.service;

import com.agridirect.common.KafkaTopics;
import com.agridirect.common.events.UserRegisteredEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

import java.util.concurrent.TimeUnit;

@Component
public class AuthEventPublisher {

    private static final Logger log = LoggerFactory.getLogger(AuthEventPublisher.class);
    private final KafkaTemplate<String, Object> kafkaTemplate;
    private final boolean kafkaEnabled;

    public AuthEventPublisher(
            KafkaTemplate<String, Object> kafkaTemplate,
            @Value("${app.kafka.enabled:true}") boolean kafkaEnabled) {
        this.kafkaTemplate = kafkaTemplate;
        this.kafkaEnabled = kafkaEnabled;
    }

    public void publishUserRegistered(UserRegisteredEvent event) {
        if (!kafkaEnabled) {
            log.info("[Kafka disabled] Skipping UserRegisteredEvent for {}", event.email());
            return;
        }
        try {
            kafkaTemplate.send(KafkaTopics.USER_EVENTS, String.valueOf(event.userId()), event)
                    .orTimeout(3, TimeUnit.SECONDS)
                    .whenComplete((res, ex) -> {
                        if (ex != null) {
                            log.warn("Kafka unavailable while publishing UserRegisteredEvent for {}: {}", event.email(), ex.getMessage());
                        } else {
                            log.info("Published UserRegisteredEvent to {} for {}", KafkaTopics.USER_EVENTS, event.email());
                        }
                    });
        } catch (Exception ex) {
            log.warn("Failed to enqueue UserRegisteredEvent for {}: {}", event.email(), ex.getMessage());
        }
    }
}
