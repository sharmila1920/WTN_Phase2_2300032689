package com.agridirect.inventory.service;

import com.agridirect.common.KafkaTopics;
import com.agridirect.common.events.InventoryEvent;
import com.agridirect.common.events.ProductEvent;
import com.agridirect.inventory.dto.InventoryDtos.*;
import com.agridirect.inventory.entity.InventoryItem;
import com.agridirect.inventory.entity.InventoryLedger;
import com.agridirect.inventory.repository.InventoryLedgerRepository;
import com.agridirect.inventory.repository.InventoryRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;

@Service
public class InventoryService {

    private static final Logger log = LoggerFactory.getLogger(InventoryService.class);
    private final InventoryRepository repository;
    private final InventoryLedgerRepository ledgerRepository;
    private final KafkaTemplate<String, Object> kafkaTemplate;
    private final RestClient restClient;
    private final String productServiceUrl;
    private final boolean kafkaEnabled;

    public InventoryService(
            InventoryRepository repository,
            InventoryLedgerRepository ledgerRepository,
            KafkaTemplate<String, Object> kafkaTemplate,
            @Value("${services.product.url:http://localhost:8083}") String productServiceUrl,
            @Value("${app.kafka.enabled:true}") boolean kafkaEnabled) {
        this.repository = repository;
        this.ledgerRepository = ledgerRepository;
        this.kafkaTemplate = kafkaTemplate;
        this.restClient = RestClient.create();
        this.productServiceUrl = productServiceUrl;
        this.kafkaEnabled = kafkaEnabled;
    }

    public List<InventoryResponse> list(Long farmerId, Boolean lowStockOnly) {
        List<InventoryItem> items = farmerId != null ? repository.findByFarmerId(farmerId) : repository.findAll();
        return items.stream()
                .filter(i -> !Boolean.TRUE.equals(lowStockOnly) || i.isLowStock())
                .map(InventoryResponse::from)
                .toList();
    }

    public InventoryResponse getByProductId(Long productId) {
        return InventoryResponse.from(findByProduct(productId));
    }

    public List<InventoryLedger> getLedger(Long productId) {
        return ledgerRepository.findByProductIdOrderByTimestampDesc(productId);
    }

    @Transactional
    public InventoryResponse initialize(InitInventoryRequest req) {
        InventoryItem item = repository.findByProductId(req.productId()).orElseGet(() ->
                new InventoryItem(
                        req.productId(),
                        req.productName() != null ? req.productName() : "Product " + req.productId(),
                        req.farmerId() != null ? req.farmerId() : 1L,
                        req.initialQuantityKg(),
                        req.lowStockThresholdKg()
                ));
        item.setAvailableQuantityKg(req.initialQuantityKg());
        if (req.productName() != null) item.setProductName(req.productName());
        if (req.farmerId() != null) item.setFarmerId(req.farmerId());
        if (req.lowStockThresholdKg() != null) item.setLowStockThresholdKg(req.lowStockThresholdKg());
        item.setUpdatedAt(Instant.now());
        item = repository.save(item);

        ledgerRepository.save(new InventoryLedger(item.getProductId(), "INITIALIZED", req.initialQuantityKg(), "INIT", "Initial stock recorded"));
        publishEvent("STOCK_INITIALIZED", item, req.initialQuantityKg(), "Stock initialized");
        return InventoryResponse.from(item);
    }

    @Transactional
    public InventoryResponse restock(Long productId, RestockRequest req) {
        InventoryItem item = findByProduct(productId);
        item.setAvailableQuantityKg(item.getAvailableQuantityKg().add(req.quantityKg()));
        item.setUpdatedAt(Instant.now());
        item = repository.save(item);

        ledgerRepository.save(new InventoryLedger(productId, "RESTOCKED", req.quantityKg(), "RESTOCK",
                req.note() != null ? req.note() : "Farmer replenished stock"));
        syncProductService(item, BigDecimal.ZERO);
        publishEvent("STOCK_RESTOCKED", item, req.quantityKg(), "Restocked " + req.quantityKg() + " kg");
        return InventoryResponse.from(item);
    }

    @Transactional
    public InventoryResponse reserve(StockOperationRequest req) {
        InventoryItem item = findByProduct(req.productId());
        if (item.getAvailableQuantityKg().compareTo(req.quantityKg()) < 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Insufficient stock for " + item.getProductName()
                            + ". Available: " + item.getAvailableQuantityKg() + " kg, requested: " + req.quantityKg() + " kg");
        }
        item.setAvailableQuantityKg(item.getAvailableQuantityKg().subtract(req.quantityKg()));
        item.setReservedQuantityKg(item.getReservedQuantityKg().add(req.quantityKg()));
        item.setUpdatedAt(Instant.now());
        item = repository.save(item);

        ledgerRepository.save(new InventoryLedger(req.productId(), "RESERVED", req.quantityKg().negate(),
                req.referenceId(), req.note() != null ? req.note() : "Reserved for order"));
        syncProductService(item, BigDecimal.ZERO);
        publishEvent("STOCK_RESERVED", item, req.quantityKg().negate(), "Reserved " + req.quantityKg() + " kg for order " + req.referenceId());
        if (item.isLowStock()) {
            publishEvent("LOW_STOCK_ALERT", item, BigDecimal.ZERO,
                    "Low stock alert: " + item.getProductName() + " has only " + item.getAvailableQuantityKg() + " kg remaining!");
        }
        return InventoryResponse.from(item);
    }

    @Transactional
    public InventoryResponse commit(StockOperationRequest req) {
        InventoryItem item = findByProduct(req.productId());
        BigDecimal toDeductFromReserved = item.getReservedQuantityKg().min(req.quantityKg());
        item.setReservedQuantityKg(item.getReservedQuantityKg().subtract(toDeductFromReserved));
        item.setSoldQuantityKg(item.getSoldQuantityKg().add(req.quantityKg()));
        item.setUpdatedAt(Instant.now());
        item = repository.save(item);

        ledgerRepository.save(new InventoryLedger(req.productId(), "DEDUCTED", req.quantityKg().negate(),
                req.referenceId(), req.note() != null ? req.note() : "Order paid & committed"));
        syncProductService(item, req.quantityKg());
        publishEvent("STOCK_DEDUCTED", item, req.quantityKg().negate(), "Order " + req.referenceId() + " stock committed");
        return InventoryResponse.from(item);
    }

    @Transactional
    public InventoryResponse release(StockOperationRequest req) {
        InventoryItem item = findByProduct(req.productId());
        BigDecimal toRelease = item.getReservedQuantityKg().min(req.quantityKg());
        item.setReservedQuantityKg(item.getReservedQuantityKg().subtract(toRelease));
        item.setAvailableQuantityKg(item.getAvailableQuantityKg().add(req.quantityKg()));
        item.setUpdatedAt(Instant.now());
        item = repository.save(item);

        ledgerRepository.save(new InventoryLedger(req.productId(), "RELEASED", req.quantityKg(),
                req.referenceId(), req.note() != null ? req.note() : "Order cancelled — stock restored"));
        syncProductService(item, BigDecimal.ZERO);
        publishEvent("STOCK_RELEASED", item, req.quantityKg(), "Released " + req.quantityKg() + " kg back to available stock");
        return InventoryResponse.from(item);
    }

    @KafkaListener(topics = KafkaTopics.PRODUCT_EVENTS, groupId = "inventory-service-group", autoStartup = "${app.kafka.enabled:true}")
    @Transactional
    public void onProductEvent(ProductEvent event) {
        if ("PRODUCT_CREATED".equals(event.eventType())) {
            initialize(new InitInventoryRequest(event.productId(), event.productName(), event.farmerId(),
                    event.initialStockKg(), new BigDecimal("20.00")));
        }
    }

    private InventoryItem findByProduct(Long productId) {
        return repository.findByProductId(productId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Inventory record not found for productId=" + productId));
    }

    private void syncProductService(InventoryItem item, BigDecimal soldDelta) {
        try {
            restClient.patch()
                    .uri(productServiceUrl + "/api/products/" + item.getProductId() + "/stock")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of("availableStockKg", item.getAvailableQuantityKg(), "soldQuantityDeltaKg", soldDelta))
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception ex) {
            log.warn("Could not sync stock to product-service for product {}: {}", item.getProductId(), ex.getMessage());
        }
    }

    private void publishEvent(String type, InventoryItem item, BigDecimal delta, String message) {
        if (!kafkaEnabled) return;
        try {
            InventoryEvent event = new InventoryEvent(
                    type, item.getProductId(), item.getProductName(), item.getFarmerId(),
                    item.getAvailableQuantityKg(), item.getReservedQuantityKg(), delta,
                    item.getLowStockThresholdKg(), message, Instant.now());
            kafkaTemplate.send(KafkaTopics.INVENTORY_EVENTS, String.valueOf(item.getProductId()), event)
                    .orTimeout(3, TimeUnit.SECONDS)
                    .whenComplete((r, ex) -> {
                        if (ex != null) log.warn("Kafka inventory-event error: {}", ex.getMessage());
                    });
        } catch (Exception ex) {
            log.warn("Failed to publish InventoryEvent: {}", ex.getMessage());
        }
    }
}
