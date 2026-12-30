package com.agridirect.common.events;

import java.math.BigDecimal;
import java.time.Instant;

public record PaymentEvent(
        String eventType, // PAYMENT_COMPLETED, PAYMENT_FAILED, PAYMENT_REFUNDED
        Long paymentId,
        String transactionRef,
        Long orderId,
        String orderNumber,
        Long buyerId,
        String buyerEmail,
        BigDecimal amount,
        String method,
        String status,
        Instant occurredAt
) {
}
