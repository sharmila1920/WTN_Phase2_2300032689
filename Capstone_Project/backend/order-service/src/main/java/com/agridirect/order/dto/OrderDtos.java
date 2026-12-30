package com.agridirect.order.dto;

import com.agridirect.order.entity.OrderStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.List;

public final class OrderDtos {

    private OrderDtos() {
    }

    public record OrderItemRequest(
            @NotNull(message = "Product ID is required") Long productId,
            @NotNull(message = "Quantity is required") @DecimalMin("0.5") BigDecimal quantityKg
    ) {
    }

    public record CreateOrderRequest(
            @NotEmpty(message = "Order must contain at least one item")
            @Valid
            List<OrderItemRequest> items,

            @NotBlank(message = "Delivery address is required")
            String deliveryAddress,

            String deliveryPhone,
            String notes
    ) {
    }

    public record StatusUpdateRequest(
            @NotNull(message = "Status is required")
            OrderStatus status,
            String note,
            String location
    ) {
    }

    public record PaymentConfirmedRequest(
            String transactionRef,
            String status,
            String method
    ) {
    }
}
