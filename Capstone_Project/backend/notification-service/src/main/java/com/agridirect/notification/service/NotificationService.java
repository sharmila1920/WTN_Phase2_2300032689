package com.agridirect.notification.service;

import com.agridirect.common.KafkaTopics;
import com.agridirect.common.events.*;
import com.agridirect.notification.entity.Notification;
import com.agridirect.notification.repository.NotificationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);
    private final NotificationRepository repository;

    public NotificationService(NotificationRepository repository) {
        this.repository = repository;
    }

    public List<Notification> getForUser(Long userId) {
        return repository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<Notification> getAll() {
        return repository.findAll();
    }

    public long unreadCount(Long userId) {
        return repository.countByUserIdAndReadFlagFalse(userId);
    }

    @Transactional
    public Notification create(Long userId, String type, String title, String message, String source) {
        return repository.save(new Notification(userId, type, title, message, source));
    }

    @Transactional
    public Notification markRead(Long id) {
        Notification n = repository.findById(id).orElseThrow();
        n.setReadFlag(true);
        return repository.save(n);
    }

    @Transactional
    public void markAllRead(Long userId) {
        List<Notification> list = repository.findByUserIdOrderByCreatedAtDesc(userId);
        list.forEach(n -> n.setReadFlag(true));
        repository.saveAll(list);
    }

    @KafkaListener(topics = KafkaTopics.USER_EVENTS, groupId = "notification-service-group", autoStartup = "${app.kafka.enabled:true}")
    public void onUserEvent(UserRegisteredEvent event) {
        log.info("Kafka USER_EVENT received for {}", event.email());
        create(event.userId(), "WELCOME", "Welcome to AgriDirect, " + event.fullName() + "!",
                "Your " + event.role() + " account is ready. Start trading directly farm-to-buyer.", "KAFKA");
    }

    @KafkaListener(topics = KafkaTopics.ORDER_EVENTS, groupId = "notification-service-group", autoStartup = "${app.kafka.enabled:true}")
    public void onOrderEvent(OrderEvent event) {
        log.info("Kafka ORDER_EVENT received: {} ({})", event.orderNumber(), event.eventType());
        create(event.buyerId(), "ORDER", "Order " + event.orderNumber() + " • " + event.status(),
                event.note() != null ? event.note() : "Order status updated to " + event.status(), "KAFKA");

        if ("ORDER_PLACED".equals(event.eventType()) && event.items() != null) {
            event.items().stream().map(OrderEvent.OrderItemEvent::farmerId).distinct().forEach(farmerId ->
                    create(farmerId, "ORDER", "New Farm Order " + event.orderNumber(),
                            event.buyerName() + " ordered fresh produce totaling ₹" + event.totalAmount(), "KAFKA"));
        }
    }

    @KafkaListener(topics = KafkaTopics.PAYMENT_EVENTS, groupId = "notification-service-group", autoStartup = "${app.kafka.enabled:true}")
    public void onPaymentEvent(PaymentEvent event) {
        log.info("Kafka PAYMENT_EVENT received: {} ({})", event.transactionRef(), event.status());
        create(event.buyerId(), "PAYMENT", "Payment " + event.status() + " • ₹" + event.amount(),
                "Transaction " + event.transactionRef() + " for order " + event.orderNumber() + " via " + event.method() + ".", "KAFKA");
    }

    @KafkaListener(topics = KafkaTopics.INVENTORY_EVENTS, groupId = "notification-service-group", autoStartup = "${app.kafka.enabled:true}")
    public void onInventoryEvent(InventoryEvent event) {
        if ("LOW_STOCK_ALERT".equals(event.eventType())) {
            log.warn("Kafka LOW_STOCK_ALERT for product {}: {} kg left", event.productName(), event.availableQuantityKg());
            create(event.farmerId(), "INVENTORY", "Low Stock Alert: " + event.productName(),
                    "Only " + event.availableQuantityKg() + " kg remaining (threshold: " + event.lowStockThresholdKg() + " kg). Please restock soon.", "KAFKA");
        }
    }
}
