package com.agridirect.product.dto;

import com.agridirect.product.entity.Product;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public final class ProductDtos {

    private ProductDtos() {
    }

    public record ProductRequest(
            @NotBlank(message = "Product name is required")
            String name,

            String description,

            @NotNull(message = "Category ID is required")
            Long categoryId,

            @NotNull(message = "Price per kg is required")
            @DecimalMin(value = "0.50", message = "Price must be at least 0.50")
            BigDecimal pricePerKg,

            String unit,

            @NotNull(message = "Initial stock quantity is required")
            @DecimalMin(value = "0.0", message = "Stock cannot be negative")
            BigDecimal availableStockKg,

            BigDecimal minOrderKg,

            boolean organic,

            LocalDate harvestDate,

            String origin,

            String farmName,

            String imageUrl
    ) {
    }

    public record PriceUpdateRequest(
            @NotNull @DecimalMin("0.50") BigDecimal pricePerKg
    ) {
    }

    public record StockSyncRequest(
            @NotNull BigDecimal availableStockKg,
            BigDecimal soldQuantityDeltaKg
    ) {
    }

    public record ProductResponse(
            Long id,
            String name,
            String description,
            Long categoryId,
            String categoryName,
            String categorySlug,
            Long farmerId,
            String farmerName,
            String farmName,
            String origin,
            BigDecimal pricePerKg,
            String unit,
            BigDecimal availableStockKg,
            BigDecimal minOrderKg,
            BigDecimal soldQuantityKg,
            boolean organic,
            LocalDate harvestDate,
            String imageUrl,
            Double rating,
            boolean active,
            Instant createdAt,
            Instant updatedAt
    ) {
        public static ProductResponse from(Product p) {
            return new ProductResponse(
                    p.getId(),
                    p.getName(),
                    p.getDescription(),
                    p.getCategory().getId(),
                    p.getCategory().getName(),
                    p.getCategory().getSlug(),
                    p.getFarmerId(),
                    p.getFarmerName(),
                    p.getFarmName(),
                    p.getOrigin(),
                    p.getPricePerKg(),
                    p.getUnit(),
                    p.getAvailableStockKg(),
                    p.getMinOrderKg(),
                    p.getSoldQuantityKg(),
                    p.isOrganic(),
                    p.getHarvestDate(),
                    p.getImageUrl(),
                    p.getRating(),
                    p.isActive(),
                    p.getCreatedAt(),
                    p.getUpdatedAt()
            );
        }
    }
}
