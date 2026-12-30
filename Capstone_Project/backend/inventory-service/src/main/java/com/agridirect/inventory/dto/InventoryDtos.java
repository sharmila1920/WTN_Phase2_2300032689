package com.agridirect.inventory.dto;

import com.agridirect.inventory.entity.InventoryItem;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.Instant;

public final class InventoryDtos {

    private InventoryDtos() {
    }

    public record InitInventoryRequest(
            @NotNull Long productId,
            String productName,
            Long farmerId,
            @NotNull @DecimalMin("0.0") BigDecimal initialQuantityKg,
            BigDecimal lowStockThresholdKg
    ) {
    }

    public record StockOperationRequest(
            @NotNull Long productId,
            @NotNull @DecimalMin("0.01") BigDecimal quantityKg,
            String referenceId,
            String note
    ) {
    }

    public record RestockRequest(
            @NotNull @DecimalMin("0.01") BigDecimal quantityKg,
            String note
    ) {
    }

    public record InventoryResponse(
            Long id,
            Long productId,
            String productName,
            Long farmerId,
            BigDecimal availableQuantityKg,
            BigDecimal reservedQuantityKg,
            BigDecimal soldQuantityKg,
            BigDecimal lowStockThresholdKg,
            boolean lowStock,
            Instant updatedAt
    ) {
        public static InventoryResponse from(InventoryItem item) {
            return new InventoryResponse(
                    item.getId(),
                    item.getProductId(),
                    item.getProductName(),
                    item.getFarmerId(),
                    item.getAvailableQuantityKg(),
                    item.getReservedQuantityKg(),
                    item.getSoldQuantityKg(),
                    item.getLowStockThresholdKg(),
                    item.isLowStock(),
                    item.getUpdatedAt()
            );
        }
    }
}
