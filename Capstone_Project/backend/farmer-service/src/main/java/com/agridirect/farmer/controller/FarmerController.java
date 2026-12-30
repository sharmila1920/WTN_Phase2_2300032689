package com.agridirect.farmer.controller;

import com.agridirect.farmer.dto.FarmerDtos.ProfileUpsertRequest;
import com.agridirect.farmer.dto.FarmerDtos.SalesDashboardResponse;
import com.agridirect.farmer.entity.FarmerProfile;
import com.agridirect.farmer.service.FarmerService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/farmers")
public class FarmerController {

    private final FarmerService farmerService;

    public FarmerController(FarmerService farmerService) {
        this.farmerService = farmerService;
    }

    @GetMapping
    public ResponseEntity<List<FarmerProfile>> listFarmers() {
        return ResponseEntity.ok(farmerService.findAll());
    }

    @GetMapping("/public")
    public ResponseEntity<List<FarmerProfile>> listPublicFarmers() {
        return ResponseEntity.ok(farmerService.findAll());
    }

    @GetMapping("/me")
    public ResponseEntity<FarmerProfile> getMyProfile(
            @RequestHeader("X-User-Id") Long userId,
            @RequestHeader(value = "X-User-Email", required = false) String email,
            @RequestHeader(value = "X-User-Name", required = false) String fullName) {
        return ResponseEntity.ok(farmerService.createDefaultIfMissing(userId, fullName, email, null, null));
    }

    @PutMapping("/me")
    public ResponseEntity<FarmerProfile> updateMyProfile(
            @RequestHeader("X-User-Id") Long userId,
            @RequestHeader(value = "X-User-Email", required = false) String email,
            @RequestHeader(value = "X-User-Name", required = false) String fullName,
            @Valid @RequestBody ProfileUpsertRequest request) {
        return ResponseEntity.ok(farmerService.upsertProfile(userId, email, fullName, request));
    }

    @GetMapping("/{userId}")
    public ResponseEntity<FarmerProfile> getByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(farmerService.findByUserId(userId));
    }

    @GetMapping("/dashboard")
    public ResponseEntity<SalesDashboardResponse> getMyDashboard(@RequestHeader("X-User-Id") Long userId) {
        return ResponseEntity.ok(farmerService.buildDashboard(userId));
    }

    @GetMapping("/{farmerId}/dashboard")
    public ResponseEntity<SalesDashboardResponse> getDashboard(@PathVariable Long farmerId) {
        return ResponseEntity.ok(farmerService.buildDashboard(farmerId));
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of("service", "farmer-service", "status", "UP"));
    }
}
