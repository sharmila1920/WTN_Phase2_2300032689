package com.wtn.marks.repository;

import com.wtn.marks.entity.EventNotification;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EventNotificationRepository extends JpaRepository<EventNotification, Long> {
    List<EventNotification> findAllByOrderByReceivedAtDesc();
}
