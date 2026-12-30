package com.agridirect.farmer.service;

import com.agridirect.common.KafkaTopics;
import com.agridirect.common.events.UserRegisteredEvent;
import com.agridirect.farmer.dto.FarmerDtos.ProfileUpsertRequest;
import com.agridirect.farmer.dto.FarmerDtos.SalesDashboardResponse;
import com.agridirect.farmer.entity.FarmerProfile;
import com.agridirect.farmer.repository.FarmerProfileRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatus;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

@Service
public class FarmerService {

    private static final Logger log = LoggerFactory.getLogger(FarmerService.class);
    private final FarmerProfileRepository repository;
    private final RestClient restClient;
    private final String productServiceUrl;
    private final String orderServiceUrl;
    private final String inventoryServiceUrl;

    public FarmerService(
            FarmerProfileRepository repository,
            @Value("${services.product.url:http://localhost:8083}") String productServiceUrl,
            @Value("${services.order.url:http://localhost:8085}") String orderServiceUrl,
            @Value("${services.inventory.url:http://localhost:8084}") String inventoryServiceUrl) {
        this.repository = repository;
        this.restClient = RestClient.create();
        this.productServiceUrl = productServiceUrl;
        this.orderServiceUrl = orderServiceUrl;
        this.inventoryServiceUrl = inventoryServiceUrl;
    }

    public List<FarmerProfile> findAll() {
        return repository.findAll();
    }

    public FarmerProfile findByUserId(Long userId) {
        return repository.findByUserId(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Farmer profile not found for userId=" + userId));
    }

    @Transactional
    public FarmerProfile upsertProfile(Long userId, String email, String fullName, ProfileUpsertRequest req) {
        FarmerProfile profile = repository.findByUserId(userId).orElseGet(() -> {
            FarmerProfile p = new FarmerProfile();
            p.setUserId(userId);
            p.setEmail(email != null ? email : "farmer" + userId + "@agridirect.in");
            p.setOwnerName(fullName != null && !fullName.isBlank() ? fullName : req.ownerName());
            p.setVerified(true);
            p.setCreatedAt(Instant.now());
            return p;
        });

        profile.setFarmName(req.farmName().trim());
        if (req.ownerName() != null && !req.ownerName().isBlank()) profile.setOwnerName(req.ownerName().trim());
        if (req.phone() != null) profile.setPhone(req.phone().trim());
        if (req.location() != null) profile.setLocation(req.location().trim());
        if (req.state() != null) profile.setState(req.state().trim());
        if (req.farmSizeAcres() != null) profile.setFarmSizeAcres(req.farmSizeAcres());
        if (req.farmingPractice() != null && !req.farmingPractice().isBlank()) profile.setFarmingPractice(req.farmingPractice().trim().toUpperCase());
        if (req.certification() != null) profile.setCertification(req.certification().trim());
        if (req.bio() != null) profile.setBio(req.bio().trim());
        if (req.upiId() != null) profile.setUpiId(req.upiId().trim());
        profile.setUpdatedAt(Instant.now());

        return repository.save(profile);
    }

    @Transactional
    public FarmerProfile createDefaultIfMissing(Long userId, String ownerName, String email, String phone, String location) {
        return repository.findByUserId(userId).orElseGet(() -> {
            FarmerProfile p = new FarmerProfile();
            p.setUserId(userId);
            p.setOwnerName(ownerName != null ? ownerName : "Farmer " + userId);
            p.setFarmName((ownerName != null ? ownerName.split(" ")[0] : "Green") + " Heritage Farm");
            p.setEmail(email != null ? email : "farmer" + userId + "@agridirect.in");
            p.setPhone(phone);
            p.setLocation(location != null ? location : "India");
            p.setFarmingPractice("ORGANIC");
            p.setVerified(true);
            p.setBio("Direct-to-buyer agricultural producer on AgriDirect.");
            return repository.save(p);
        });
    }

    @KafkaListener(topics = KafkaTopics.USER_EVENTS, groupId = "farmer-service-group", autoStartup = "${app.kafka.enabled:true}")
    public void onUserRegistered(UserRegisteredEvent event) {
        if ("FARMER".equalsIgnoreCase(event.role())) {
            log.info("Auto-creating farmer profile from Kafka UserRegisteredEvent for {}", event.email());
            createDefaultIfMissing(event.userId(), event.fullName(), event.email(), event.phone(), event.location());
        }
    }

    @SuppressWarnings("unchecked")
    public SalesDashboardResponse buildDashboard(Long farmerId) {
        FarmerProfile profile = repository.findByUserId(farmerId)
                .orElseGet(() -> createDefaultIfMissing(farmerId, "Farmer " + farmerId, null, null, null));

        List<Map<String, Object>> products = fetchList(productServiceUrl + "/api/products?farmerId=" + farmerId);
        List<Map<String, Object>> orders = fetchList(orderServiceUrl + "/api/orders/farmer/" + farmerId);
        List<Map<String, Object>> inventory = fetchList(inventoryServiceUrl + "/api/inventory?farmerId=" + farmerId);

        BigDecimal inventoryValue = BigDecimal.ZERO;
        Map<Long, String> productCategoryMap = new HashMap<>();
        for (Map<String, Object> p : products) {
            BigDecimal price = toBigDecimal(p.get("pricePerKg"));
            BigDecimal stock = toBigDecimal(p.get("availableStockKg"));
            inventoryValue = inventoryValue.add(price.multiply(stock));
            if (p.get("id") instanceof Number n) {
                productCategoryMap.put(n.longValue(), String.valueOf(p.getOrDefault("categoryName", "General")));
            }
        }

        long lowStockCount = inventory.stream()
                .filter(i -> Boolean.TRUE.equals(i.get("lowStock")))
                .count();

        BigDecimal totalRevenue = BigDecimal.ZERO;
        BigDecimal totalKgSold = BigDecimal.ZERO;
        Map<String, BigDecimal> categoryRevenue = new LinkedHashMap<>();

        for (Map<String, Object> order : orders) {
            String status = String.valueOf(order.getOrDefault("status", ""));
            if ("CANCELLED".equalsIgnoreCase(status)) {
                continue;
            }
            Object itemsObj = order.get("items");
            if (itemsObj instanceof List<?> items) {
                for (Object itemObj : items) {
                    if (itemObj instanceof Map<?, ?> item) {
                        Object fidObj = item.get("farmerId");
                        if (fidObj instanceof Number fid && fid.longValue() == farmerId) {
                            BigDecimal subtotal = toBigDecimal(item.get("subtotal"));
                            BigDecimal qty = toBigDecimal(item.get("quantityKg"));
                            totalRevenue = totalRevenue.add(subtotal);
                            totalKgSold = totalKgSold.add(qty);
                            long pid = item.get("productId") instanceof Number n ? n.longValue() : -1L;
                            String cat = productCategoryMap.getOrDefault(pid, "Other");
                            categoryRevenue.merge(cat, subtotal, BigDecimal::add);
                        }
                    }
                }
            }
        }

        List<Map<String, Object>> revByCat = categoryRevenue.entrySet().stream()
                .map(e -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("category", e.getKey());
                    m.put("revenue", e.getValue());
                    return m;
                }).toList();

        List<Map<String, Object>> recent = orders.stream().limit(10).toList();

        return new SalesDashboardResponse(
                farmerId,
                profile.getFarmName(),
                profile.isVerified(),
                totalRevenue,
                orders.size(),
                totalKgSold,
                products.size(),
                lowStockCount,
                inventoryValue,
                revByCat,
                recent
        );
    }

    private List<Map<String, Object>> fetchList(String url) {
        try {
            List<Map<String, Object>> result = restClient.get()
                    .uri(url)
                    .retrieve()
                    .body(new ParameterizedTypeReference<>() {});
            return result != null ? result : List.of();
        } catch (Exception ex) {
            log.warn("Could not fetch {}: {}", url, ex.getMessage());
            return List.of();
        }
    }

    private BigDecimal toBigDecimal(Object val) {
        if (val == null) return BigDecimal.ZERO;
        if (val instanceof BigDecimal bd) return bd;
        if (val instanceof Number n) return BigDecimal.valueOf(n.doubleValue());
        try {
            return new BigDecimal(val.toString());
        } catch (Exception ex) {
            return BigDecimal.ZERO;
        }
    }
}
