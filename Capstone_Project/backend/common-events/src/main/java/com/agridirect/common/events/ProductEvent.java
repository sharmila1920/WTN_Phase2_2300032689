package com.agridirect.common.events;

import java.math.BigDecimal;
import java.time.Instant;

public record ProductEvent(
        String eventType, // PRODUCT_CREATED, PRODUCT_UPDATED, PRODUCT_PRICE_CHANGED, PRODUCT_DELETED
        Long productId,
        String productName,
        String categoryName,
        Long farmerId,
        String farmerName,
        BigDecimal pricePerKg,
        BigDecimal initialStockKg,
        boolean organic,
        Instant occurredAt
) {
}
