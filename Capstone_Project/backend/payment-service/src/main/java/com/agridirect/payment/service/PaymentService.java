package com.agridirect.payment.service;

import com.agridirect.common.KafkaTopics;
import com.agridirect.common.events.PaymentEvent;
import com.agridirect.payment.entity.Payment;
import com.agridirect.payment.repository.PaymentRepository;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

@Service
public class PaymentService {

    private static final Logger log = LoggerFactory.getLogger(PaymentService.class);
    private final PaymentRepository repository;
    private final KafkaTemplate<String, Object> kafkaTemplate;
    private final RestClient restClient;
    private final String orderServiceUrl;
    private final boolean kafkaEnabled;

    public PaymentService(
            PaymentRepository repository,
            KafkaTemplate<String, Object> kafkaTemplate,
            @Value("${services.order.url:http://localhost:8085}") String orderServiceUrl,
            @Value("${app.kafka.enabled:true}") boolean kafkaEnabled) {
        this.repository = repository;
        this.kafkaTemplate = kafkaTemplate;
        this.restClient = RestClient.create();
        this.orderServiceUrl = orderServiceUrl;
        this.kafkaEnabled = kafkaEnabled;
    }

    public record ProcessPaymentRequest(
            @NotNull Long orderId,
            @NotBlank String orderNumber,
            @NotNull @DecimalMin("1.00") BigDecimal amount,
            @NotBlank String method, // UPI, CARD, NET_BANKING, COD
            String paymentDetail
    ) {
    }

    @Transactional
    public Payment processPayment(ProcessPaymentRequest req, Long buyerId, String buyerEmail) {
        var existing = repository.findByOrderId(req.orderId());
        if (existing.isPresent() && "COMPLETED".equalsIgnoreCase(existing.get().getStatus())) {
            return existing.get();
        }

        String method = req.method().trim().toUpperCase();
        String status = "COD".equals(method) ? "COD_PENDING" : "COMPLETED";
        String txnRef = "TXN-AGR-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        Payment payment = existing.orElseGet(Payment::new);
        payment.setTransactionRef(txnRef);
        payment.setOrderId(req.orderId());
        payment.setOrderNumber(req.orderNumber());
        payment.setBuyerId(buyerId != null ? buyerId : 3L);
        payment.setBuyerEmail(buyerEmail);
        payment.setAmount(req.amount());
        payment.setMethod(method);
        payment.setStatus(status);
        payment.setPaymentDetail(req.paymentDetail());
        payment.setCreatedAt(Instant.now());

        payment = repository.save(payment);

        // Notify OrderService directly so state transitions cleanly even when Kafka is off
        notifyOrderService(payment);

        // Publish Kafka event for OrderService & NotificationService
        publishEvent("PAYMENT_COMPLETED", payment);
        return payment;
    }

    public Payment getByOrderId(Long orderId) {
        return repository.findByOrderId(orderId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Payment not found for orderId=" + orderId));
    }

    public List<Payment> getMyPayments(Long buyerId) {
        return repository.findByBuyerIdOrderByCreatedAtDesc(buyerId);
    }

    public List<Payment> getAll() {
        return repository.findAll();
    }

    @Transactional
    public Payment refund(Long paymentId) {
        Payment p = repository.findById(paymentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Payment not found"));
        p.setStatus("REFUNDED");
        p = repository.save(p);
        publishEvent("PAYMENT_REFUNDED", p);
        return p;
    }

    private void notifyOrderService(Payment payment) {
        try {
            restClient.post()
                    .uri(orderServiceUrl + "/api/orders/" + payment.getOrderId() + "/payment-confirmed")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of(
                            "transactionRef", payment.getTransactionRef(),
                            "status", payment.getStatus(),
                            "method", payment.getMethod()))
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception ex) {
            log.warn("Could not notify order-service for order {}: {}", payment.getOrderId(), ex.getMessage());
        }
    }

    private void publishEvent(String eventType, Payment p) {
        if (!kafkaEnabled) return;
        try {
            PaymentEvent event = new PaymentEvent(eventType, p.getId(), p.getTransactionRef(),
                    p.getOrderId(), p.getOrderNumber(), p.getBuyerId(), p.getBuyerEmail(),
                    p.getAmount(), p.getMethod(), p.getStatus(), Instant.now());
            kafkaTemplate.send(KafkaTopics.PAYMENT_EVENTS, p.getOrderNumber(), event)
                    .orTimeout(3, TimeUnit.SECONDS)
                    .whenComplete((r, ex) -> {
                        if (ex != null) log.warn("Kafka payment-event error: {}", ex.getMessage());
                    });
        } catch (Exception ex) {
            log.warn("Failed to publish PaymentEvent: {}", ex.getMessage());
        }
    }
}
