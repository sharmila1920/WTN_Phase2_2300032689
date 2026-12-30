package com.agridirect.gateway.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.time.Duration;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/health")
public class GatewayHealthController {

    private final WebClient webClient;
    private final List<ServiceTarget> services;

    public GatewayHealthController(
            @Value("${services.auth.health:http://localhost:8081/actuator/health}") String authHealth,
            @Value("${services.farmer.health:http://localhost:8082/actuator/health}") String farmerHealth,
            @Value("${services.product.health:http://localhost:8083/actuator/health}") String productHealth,
            @Value("${services.inventory.health:http://localhost:8084/actuator/health}") String inventoryHealth,
            @Value("${services.order.health:http://localhost:8085/actuator/health}") String orderHealth,
            @Value("${services.payment.health:http://localhost:8086/actuator/health}") String paymentHealth,
            @Value("${services.notification.health:http://localhost:8087/actuator/health}") String notificationHealth) {
        this.webClient = WebClient.builder().build();
        this.services = List.of(
                new ServiceTarget("auth-service", 8081, authHealth),
                new ServiceTarget("farmer-service", 8082, farmerHealth),
                new ServiceTarget("product-service", 8083, productHealth),
                new ServiceTarget("inventory-service", 8084, inventoryHealth),
                new ServiceTarget("order-service", 8085, orderHealth),
                new ServiceTarget("payment-service", 8086, paymentHealth),
                new ServiceTarget("notification-service", 8087, notificationHealth)
        );
    }

    @GetMapping
    public Mono<Map<String, Object>> checkAll() {
        return Flux.fromIterable(services)
                .flatMap(svc -> webClient.get()
                        .uri(svc.healthUrl())
                        .retrieve()
                        .bodyToMono(Map.class)
                        .timeout(Duration.ofSeconds(2))
                        .map(body -> entry(svc, "UP"))
                        .onErrorReturn(entry(svc, "DOWN")))
                .collectList()
                .map(list -> {
                    Map<String, Object> result = new LinkedHashMap<>();
                    result.put("gateway", "UP");
                    result.put("timestamp", Instant.now().toString());
                    result.put("services", list);
                    return result;
                });
    }

    private Map<String, Object> entry(ServiceTarget svc, String status) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("name", svc.name());
        m.put("port", svc.port());
        m.put("status", status);
        return m;
    }

    private record ServiceTarget(String name, int port, String healthUrl) {
    }
}
