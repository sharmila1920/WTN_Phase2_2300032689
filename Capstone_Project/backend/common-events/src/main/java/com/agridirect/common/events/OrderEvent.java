package com.agridirect.common.events;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record OrderEvent(
        String eventType, // ORDER_PLACED, ORDER_CONFIRMED, ORDER_STATUS_CHANGED, ORDER_CANCELLED
        Long orderId,
        String orderNumber,
        Long buyerId,
        String buyerName,
        String buyerEmail,
        String buyerRole,
        String status,
        BigDecimal totalAmount,
        List<OrderItemEvent> items,
        String note,
        Instant occurredAt
) {
    public record OrderItemEvent(
            Long productId,
            String productName,
            Long farmerId,
            String farmerName,
            BigDecimal quantityKg,
            BigDecimal unitPrice,
            BigDecimal subtotal
    ) {
    }
}
