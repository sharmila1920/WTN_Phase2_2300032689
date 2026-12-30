package com.agridirect.order.service;

import com.agridirect.common.KafkaTopics;
import com.agridirect.common.events.OrderEvent;
import com.agridirect.common.events.PaymentEvent;
import com.agridirect.order.dto.OrderDtos.*;
import com.agridirect.order.entity.Order;
import com.agridirect.order.entity.OrderItem;
import com.agridirect.order.entity.OrderStatus;
import com.agridirect.order.repository.OrderRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.TimeUnit;

@Service
public class OrderService {

    private static final Logger log = LoggerFactory.getLogger(OrderService.class);
    private final OrderRepository orderRepository;
    private final KafkaTemplate<String, Object> kafkaTemplate;
    private final RestClient restClient;
    private final String productServiceUrl;
    private final String inventoryServiceUrl;
    private final String notificationServiceUrl;
    private final boolean kafkaEnabled;

    public OrderService(
            OrderRepository orderRepository,
            KafkaTemplate<String, Object> kafkaTemplate,
            @Value("${services.product.url:http://localhost:8083}") String productServiceUrl,
            @Value("${services.inventory.url:http://localhost:8084}") String inventoryServiceUrl,
            @Value("${services.notification.url:http://localhost:8087}") String notificationServiceUrl,
            @Value("${app.kafka.enabled:true}") boolean kafkaEnabled) {
        this.orderRepository = orderRepository;
        this.kafkaTemplate = kafkaTemplate;
        this.restClient = RestClient.create();
        this.productServiceUrl = productServiceUrl;
        this.inventoryServiceUrl = inventoryServiceUrl;
        this.notificationServiceUrl = notificationServiceUrl;
        this.kafkaEnabled = kafkaEnabled;
    }

    public List<Order> getMyOrders(Long buyerId) {
        return orderRepository.findByBuyerIdOrderByCreatedAtDesc(buyerId);
    }

    public List<Order> getFarmerOrders(Long farmerId) {
        return orderRepository.findOrdersForFarmer(farmerId);
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    public Order getById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found with id=" + id));
    }

    @Transactional
    public Order placeOrder(CreateOrderRequest req, Long buyerId, String buyerName, String buyerEmail, String buyerRole) {
        String orderNumber = "AGR-" + (100000 + new Random().nextInt(899999));

        Order order = new Order();
        order.setOrderNumber(orderNumber);
        order.setBuyerId(buyerId != null ? buyerId : 3L);
        order.setBuyerName(buyerName != null && !buyerName.isBlank() ? buyerName : "Buyer " + buyerId);
        order.setBuyerEmail(buyerEmail);
        order.setBuyerRole(buyerRole != null ? buyerRole : "CUSTOMER");
        order.setDeliveryAddress(req.deliveryAddress().trim());
        order.setDeliveryPhone(req.deliveryPhone());
        order.setNotes(req.notes());
        order.setStatus(OrderStatus.PLACED);
        order.setPaymentStatus("PENDING");

        List<OrderItem> reservedItems = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;

        try {
            for (OrderItemRequest itemReq : req.items()) {
                Map<String, Object> product = fetchProduct(itemReq.productId());
                if (product == null) {
                    throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found: id=" + itemReq.productId());
                }

                String productName = String.valueOf(product.get("name"));
                Long farmerId = ((Number) product.get("farmerId")).longValue();
                String farmerName = String.valueOf(product.getOrDefault("farmerName", "Farmer"));
                BigDecimal unitPrice = toBigDecimal(product.get("pricePerKg"));
                String imageUrl = product.get("imageUrl") != null ? String.valueOf(product.get("imageUrl")) : null;

                // Authoritatively reserve stock in InventoryService
                reserveStock(itemReq.productId(), itemReq.quantityKg(), orderNumber);

                OrderItem item = new OrderItem();
                item.setProductId(itemReq.productId());
                item.setProductName(productName);
                item.setFarmerId(farmerId);
                item.setFarmerName(farmerName);
                item.setQuantityKg(itemReq.quantityKg());
                item.setUnitPrice(unitPrice);
                item.setSubtotal(unitPrice.multiply(itemReq.quantityKg()));
                item.setImageUrl(imageUrl);

                order.addItem(item);
                reservedItems.add(item);
                total = total.add(item.getSubtotal());
            }
        } catch (RuntimeException ex) {
            // Compensating saga rollback for any already-reserved items
            for (OrderItem reserved : reservedItems) {
                releaseStock(reserved.getProductId(), reserved.getQuantityKg(), orderNumber, "Compensating rollback");
            }
            throw ex;
        }

        order.setTotalAmount(total);
        order.addTracking(OrderStatus.PLACED, "Order placed directly with farm. Awaiting payment confirmation.", "AgriDirect Platform");
        order = orderRepository.save(order);

        publishOrderEvent("ORDER_PLACED", order, "New order placed for ₹" + order.getTotalAmount());
        notifyFallback(order.getBuyerId(), "ORDER", "Order " + order.getOrderNumber() + " Placed",
                "Your order totaling ₹" + order.getTotalAmount() + " has been placed and stock reserved.");
        for (Long farmerId : order.getItems().stream().map(OrderItem::getFarmerId).distinct().toList()) {
            notifyFallback(farmerId, "ORDER", "New Farm Order " + order.getOrderNumber(),
                    order.getBuyerName() + " placed an order totaling ₹" + order.getTotalAmount());
        }
        return order;
    }

    @Transactional
    public Order markPaymentConfirmed(Long orderId, PaymentConfirmedRequest req) {
        Order order = getById(orderId);
        if ("COMPLETED".equalsIgnoreCase(order.getPaymentStatus())) {
            return order;
        }
        String status = req.status() != null ? req.status().toUpperCase() : "COMPLETED";
        order.setPaymentStatus(status);
        order.setPaymentRef(req.transactionRef());
        order.setUpdatedAt(Instant.now());

        if ("COMPLETED".equals(status) || "COD_PENDING".equals(status)) {
            if (order.getStatus() == OrderStatus.PLACED) {
                order.setStatus(OrderStatus.CONFIRMED);
            }
            String note = "COD_PENDING".equals(status)
                    ? "Cash on Delivery selected. Order confirmed with farmer."
                    : "Payment completed via " + (req.method() != null ? req.method() : "Online") + " (Ref: " + req.transactionRef() + ").";
            order.addTracking(OrderStatus.CONFIRMED, note, "Payment Gateway");

            for (OrderItem item : order.getItems()) {
                commitStock(item.getProductId(), item.getQuantityKg(), order.getOrderNumber());
            }
        }
        order = orderRepository.save(order);
        publishOrderEvent("ORDER_CONFIRMED", order, "Order confirmed after payment " + req.transactionRef());
        notifyFallback(order.getBuyerId(), "PAYMENT", "Order " + order.getOrderNumber() + " Confirmed",
                "Payment received (" + req.transactionRef() + "). The farmer is preparing your harvest.");
        return order;
    }

    @Transactional
    public Order updateStatus(Long orderId, StatusUpdateRequest req) {
        Order order = getById(orderId);
        if (order.getStatus() == OrderStatus.CANCELLED || order.getStatus() == OrderStatus.DELIVERED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot update order in terminal status: " + order.getStatus());
        }
        if (req.status() == OrderStatus.CANCELLED) {
            return cancelOrder(orderId, req.note());
        }
        order.setStatus(req.status());
        order.setUpdatedAt(Instant.now());
        String defaultNote = switch (req.status()) {
            case CONFIRMED -> "Farmer accepted the order.";
            case PACKED -> "Harvest freshly graded, weighed, and packed for dispatch.";
            case SHIPPED -> "Dispatched from farm warehouse with agri-logistics partner.";
            case OUT_FOR_DELIVERY -> "Shipment arrived at local hub and is out for delivery.";
            case DELIVERED -> "Order successfully delivered to buyer. Thank you for buying farm-direct!";
            default -> "Order status updated to " + req.status();
        };
        order.addTracking(req.status(), req.note() != null && !req.note().isBlank() ? req.note() : defaultNote,
                req.location() != null && !req.location().isBlank() ? req.location() : "AgriDirect Logistics");

        order = orderRepository.save(order);
        publishOrderEvent("ORDER_STATUS_CHANGED", order, defaultNote);
        notifyFallback(order.getBuyerId(), "TRACKING", "Order " + order.getOrderNumber() + " → " + req.status(),
                req.note() != null && !req.note().isBlank() ? req.note() : defaultNote);
        return order;
    }

    @Transactional
    public Order cancelOrder(Long orderId, String reason) {
        Order order = getById(orderId);
        if (order.getStatus() == OrderStatus.SHIPPED || order.getStatus() == OrderStatus.OUT_FOR_DELIVERY || order.getStatus() == OrderStatus.DELIVERED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot cancel an order that has already been shipped");
        }
        if (order.getStatus() == OrderStatus.CANCELLED) {
            return order;
        }
        order.setStatus(OrderStatus.CANCELLED);
        if ("COMPLETED".equalsIgnoreCase(order.getPaymentStatus())) {
            order.setPaymentStatus("REFUNDED");
        }
        order.setUpdatedAt(Instant.now());
        order.addTracking(OrderStatus.CANCELLED, reason != null && !reason.isBlank() ? reason : "Order cancelled.", "AgriDirect Platform");

        for (OrderItem item : order.getItems()) {
            releaseStock(item.getProductId(), item.getQuantityKg(), order.getOrderNumber(), "Order cancelled");
        }
        order = orderRepository.save(order);
        publishOrderEvent("ORDER_CANCELLED", order, "Order cancelled");
        return order;
    }

    @KafkaListener(topics = KafkaTopics.PAYMENT_EVENTS, groupId = "order-service-group", autoStartup = "${app.kafka.enabled:true}")
    public void onPaymentEvent(PaymentEvent event) {
        if ("PAYMENT_COMPLETED".equals(event.eventType())) {
            log.info("Received Kafka PaymentEvent for order {}", event.orderId());
            markPaymentConfirmed(event.orderId(), new PaymentConfirmedRequest(event.transactionRef(), event.status(), event.method()));
        }
    }

    private Map<String, Object> fetchProduct(Long productId) {
        try {
            return restClient.get()
                    .uri(productServiceUrl + "/api/products/" + productId)
                    .retrieve()
                    .body(new ParameterizedTypeReference<>() {});
        } catch (HttpClientErrorException.NotFound ex) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found: " + productId);
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "ProductService unavailable: " + ex.getMessage());
        }
    }

    private void reserveStock(Long productId, BigDecimal qty, String orderNumber) {
        try {
            restClient.post()
                    .uri(inventoryServiceUrl + "/api/inventory/reserve")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of("productId", productId, "quantityKg", qty, "referenceId", orderNumber, "note", "Order placement"))
                    .retrieve()
                    .toBodilessEntity();
        } catch (HttpClientErrorException ex) {
            throw new ResponseStatusException(HttpStatus.valueOf(ex.getStatusCode().value()), ex.getResponseBodyAsString());
        } catch (Exception ex) {
            log.warn("InventoryService reserve failed: {}", ex.getMessage());
        }
    }

    private void commitStock(Long productId, BigDecimal qty, String orderNumber) {
        try {
            restClient.post()
                    .uri(inventoryServiceUrl + "/api/inventory/commit")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of("productId", productId, "quantityKg", qty, "referenceId", orderNumber, "note", "Payment confirmed"))
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception ex) {
            log.warn("InventoryService commit failed: {}", ex.getMessage());
        }
    }

    private void releaseStock(Long productId, BigDecimal qty, String orderNumber, String note) {
        try {
            restClient.post()
                    .uri(inventoryServiceUrl + "/api/inventory/release")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of("productId", productId, "quantityKg", qty, "referenceId", orderNumber, "note", note))
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception ex) {
            log.warn("InventoryService release failed: {}", ex.getMessage());
        }
    }

    private void notifyFallback(Long userId, String type, String title, String message) {
        if (kafkaEnabled) return;
        try {
            restClient.post()
                    .uri(notificationServiceUrl + "/api/notifications")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of("userId", userId != null ? userId : 1L, "type", type, "title", title, "message", message))
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception ex) {
            log.debug("Notification fallback skipped: {}", ex.getMessage());
        }
    }

    private void publishOrderEvent(String eventType, Order order, String note) {
        if (!kafkaEnabled) return;
        try {
            List<OrderEvent.OrderItemEvent> itemEvents = order.getItems().stream()
                    .map(i -> new OrderEvent.OrderItemEvent(i.getProductId(), i.getProductName(), i.getFarmerId(),
                            i.getFarmerName(), i.getQuantityKg(), i.getUnitPrice(), i.getSubtotal()))
                    .toList();
            OrderEvent event = new OrderEvent(eventType, order.getId(), order.getOrderNumber(),
                    order.getBuyerId(), order.getBuyerName(), order.getBuyerEmail(), order.getBuyerRole(),
                    order.getStatus().name(), order.getTotalAmount(), itemEvents, note, Instant.now());
            kafkaTemplate.send(KafkaTopics.ORDER_EVENTS, order.getOrderNumber(), event)
                    .orTimeout(3, TimeUnit.SECONDS)
                    .whenComplete((r, ex) -> {
                        if (ex != null) log.warn("Kafka order-event error: {}", ex.getMessage());
                    });
        } catch (Exception ex) {
            log.warn("Failed to publish OrderEvent: {}", ex.getMessage());
        }
    }

    private BigDecimal toBigDecimal(Object val) {
        if (val == null) return BigDecimal.ZERO;
        if (val instanceof BigDecimal bd) return bd;
        if (val instanceof Number n) return BigDecimal.valueOf(n.doubleValue());
        return new BigDecimal(val.toString());
    }
}
