package com.agridirect.product.service;

import com.agridirect.common.KafkaTopics;
import com.agridirect.common.events.InventoryEvent;
import com.agridirect.common.events.ProductEvent;
import com.agridirect.product.dto.ProductDtos.*;
import com.agridirect.product.entity.Category;
import com.agridirect.product.entity.Product;
import com.agridirect.product.repository.CategoryRepository;
import com.agridirect.product.repository.ProductRepository;
import jakarta.persistence.criteria.Predicate;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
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
import java.util.*;
import java.util.concurrent.TimeUnit;

@Service
public class ProductService {

    private static final Logger log = LoggerFactory.getLogger(ProductService.class);
    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final KafkaTemplate<String, Object> kafkaTemplate;
    private final RestClient restClient;
    private final String inventoryServiceUrl;
    private final boolean kafkaEnabled;

    public ProductService(
            ProductRepository productRepository,
            CategoryRepository categoryRepository,
            KafkaTemplate<String, Object> kafkaTemplate,
            @Value("${services.inventory.url:http://localhost:8084}") String inventoryServiceUrl,
            @Value("${app.kafka.enabled:true}") boolean kafkaEnabled) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.kafkaTemplate = kafkaTemplate;
        this.restClient = RestClient.create();
        this.inventoryServiceUrl = inventoryServiceUrl;
        this.kafkaEnabled = kafkaEnabled;
    }

    public List<Category> listCategories() {
        return categoryRepository.findAll(Sort.by("name").ascending());
    }

    public List<ProductResponse> search(
            String q,
            Long categoryId,
            String categorySlug,
            Boolean organic,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Long farmerId,
            String sortBy) {

        Specification<Product> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.isTrue(root.get("active")));

            if (q != null && !q.isBlank()) {
                String pattern = "%" + q.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("name")), pattern),
                        cb.like(cb.lower(root.get("description")), pattern),
                        cb.like(cb.lower(root.get("origin")), pattern),
                        cb.like(cb.lower(root.get("farmerName")), pattern)
                ));
            }
            if (categoryId != null) {
                predicates.add(cb.equal(root.get("category").get("id"), categoryId));
            }
            if (categorySlug != null && !categorySlug.isBlank() && !"all".equalsIgnoreCase(categorySlug)) {
                predicates.add(cb.equal(cb.lower(root.get("category").get("slug")), categorySlug.trim().toLowerCase()));
            }
            if (Boolean.TRUE.equals(organic)) {
                predicates.add(cb.isTrue(root.get("organic")));
            }
            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("pricePerKg"), minPrice));
            }
            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("pricePerKg"), maxPrice));
            }
            if (farmerId != null) {
                predicates.add(cb.equal(root.get("farmerId"), farmerId));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Sort sort = switch (sortBy == null ? "newest" : sortBy.toLowerCase()) {
            case "price_asc" -> Sort.by("pricePerKg").ascending();
            case "price_desc" -> Sort.by("pricePerKg").descending();
            case "rating" -> Sort.by("rating").descending();
            default -> Sort.by("createdAt").descending();
        };

        return productRepository.findAll(spec, sort).stream().map(ProductResponse::from).toList();
    }

    public ProductResponse getById(Long id) {
        return ProductResponse.from(findEntity(id));
    }

    @Transactional
    public ProductResponse create(ProductRequest req, Long farmerId, String farmerName) {
        Category category = categoryRepository.findById(req.categoryId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Category not found"));

        Product p = new Product();
        p.setName(req.name().trim());
        p.setDescription(req.description() != null ? req.description().trim() : "");
        p.setCategory(category);
        p.setFarmerId(farmerId != null ? farmerId : 1L);
        p.setFarmerName(farmerName != null && !farmerName.isBlank() ? farmerName : "AgriDirect Farmer");
        p.setFarmName(req.farmName() != null && !req.farmName().isBlank() ? req.farmName().trim() : p.getFarmerName() + " Farm");
        p.setOrigin(req.origin() != null && !req.origin().isBlank() ? req.origin().trim() : "India");
        p.setPricePerKg(req.pricePerKg());
        p.setUnit(req.unit() != null && !req.unit().isBlank() ? req.unit().trim() : "kg");
        p.setAvailableStockKg(req.availableStockKg());
        p.setMinOrderKg(req.minOrderKg() != null ? req.minOrderKg() : BigDecimal.ONE);
        p.setOrganic(req.organic());
        p.setHarvestDate(req.harvestDate());
        p.setImageUrl(req.imageUrl());
        p.setActive(true);
        p.setCreatedAt(Instant.now());
        p.setUpdatedAt(Instant.now());

        p = productRepository.save(p);

        publishProductEvent("PRODUCT_CREATED", p);
        syncInitialInventory(p);
        return ProductResponse.from(p);
    }

    @Transactional
    public ProductResponse update(Long id, ProductRequest req, Long farmerId, String role) {
        Product p = findEntity(id);
        enforceOwner(p, farmerId, role);

        Category category = categoryRepository.findById(req.categoryId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Category not found"));

        p.setName(req.name().trim());
        p.setDescription(req.description());
        p.setCategory(category);
        p.setPricePerKg(req.pricePerKg());
        p.setUnit(req.unit() != null && !req.unit().isBlank() ? req.unit() : p.getUnit());
        p.setAvailableStockKg(req.availableStockKg());
        if (req.minOrderKg() != null) p.setMinOrderKg(req.minOrderKg());
        p.setOrganic(req.organic());
        p.setHarvestDate(req.harvestDate());
        if (req.origin() != null) p.setOrigin(req.origin());
        if (req.farmName() != null) p.setFarmName(req.farmName());
        if (req.imageUrl() != null) p.setImageUrl(req.imageUrl());
        p.setUpdatedAt(Instant.now());

        p = productRepository.save(p);
        publishProductEvent("PRODUCT_UPDATED", p);
        return ProductResponse.from(p);
    }

    @Transactional
    public ProductResponse updatePrice(Long id, BigDecimal newPrice, Long farmerId, String role) {
        Product p = findEntity(id);
        enforceOwner(p, farmerId, role);
        p.setPricePerKg(newPrice);
        p.setUpdatedAt(Instant.now());
        p = productRepository.save(p);
        publishProductEvent("PRODUCT_PRICE_CHANGED", p);
        return ProductResponse.from(p);
    }

    @Transactional
    public ProductResponse syncStock(Long id, StockSyncRequest req) {
        Product p = findEntity(id);
        p.setAvailableStockKg(req.availableStockKg().max(BigDecimal.ZERO));
        if (req.soldQuantityDeltaKg() != null && req.soldQuantityDeltaKg().compareTo(BigDecimal.ZERO) > 0) {
            p.setSoldQuantityKg(p.getSoldQuantityKg().add(req.soldQuantityDeltaKg()));
        }
        p.setUpdatedAt(Instant.now());
        return ProductResponse.from(productRepository.save(p));
    }

    @Transactional
    public void delete(Long id, Long farmerId, String role) {
        Product p = findEntity(id);
        enforceOwner(p, farmerId, role);
        p.setActive(false);
        p.setUpdatedAt(Instant.now());
        productRepository.save(p);
        publishProductEvent("PRODUCT_DELETED", p);
    }

    @KafkaListener(topics = KafkaTopics.INVENTORY_EVENTS, groupId = "product-service-group", autoStartup = "${app.kafka.enabled:true}")
    @Transactional
    public void onInventoryEvent(InventoryEvent event) {
        productRepository.findById(event.productId()).ifPresent(p -> {
            p.setAvailableStockKg(event.availableQuantityKg().max(BigDecimal.ZERO));
            p.setUpdatedAt(Instant.now());
            productRepository.save(p);
            log.info("Synced product {} stock from Kafka InventoryEvent -> {} kg", p.getId(), event.availableQuantityKg());
        });
    }

    private Product findEntity(Long id) {
        return productRepository.findById(id)
                .filter(Product::isActive)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found with id=" + id));
    }

    private void enforceOwner(Product p, Long userId, String role) {
        if ("ADMIN".equalsIgnoreCase(role)) return;
        if (userId != null && !p.getFarmerId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only modify your own listings");
        }
    }

    private void syncInitialInventory(Product p) {
        try {
            Map<String, Object> body = new LinkedHashMap<>();
            body.put("productId", p.getId());
            body.put("productName", p.getName());
            body.put("farmerId", p.getFarmerId());
            body.put("initialQuantityKg", p.getAvailableStockKg());
            body.put("lowStockThresholdKg", 20);

            restClient.post()
                    .uri(inventoryServiceUrl + "/api/inventory")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception ex) {
            log.warn("Could not immediately sync inventory for product {}: {}", p.getId(), ex.getMessage());
        }
    }

    private void publishProductEvent(String type, Product p) {
        if (!kafkaEnabled) return;
        try {
            ProductEvent event = new ProductEvent(
                    type, p.getId(), p.getName(), p.getCategory().getName(),
                    p.getFarmerId(), p.getFarmerName(), p.getPricePerKg(),
                    p.getAvailableStockKg(), p.isOrganic(), Instant.now());
            kafkaTemplate.send(KafkaTopics.PRODUCT_EVENTS, String.valueOf(p.getId()), event)
                    .orTimeout(3, TimeUnit.SECONDS)
                    .whenComplete((r, ex) -> {
                        if (ex != null) log.warn("Kafka product-event error: {}", ex.getMessage());
                    });
        } catch (Exception ex) {
            log.warn("Failed to publish ProductEvent: {}", ex.getMessage());
        }
    }
}
