package com.agridirect.common.events;

import java.math.BigDecimal;
import java.time.Instant;

public record InventoryEvent(
        String eventType, // STOCK_INITIALIZED, STOCK_RESERVED, STOCK_DEDUCTED, STOCK_RELEASED, STOCK_RESTOCKED, LOW_STOCK_ALERT
        Long productId,
        String productName,
        Long farmerId,
        BigDecimal availableQuantityKg,
        BigDecimal reservedQuantityKg,
        BigDecimal changeQuantityKg,
        BigDecimal lowStockThresholdKg,
        String message,
        Instant occurredAt
) {
}
