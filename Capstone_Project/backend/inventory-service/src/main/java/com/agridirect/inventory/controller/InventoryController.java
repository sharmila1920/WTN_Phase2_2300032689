package com.agridirect.inventory.controller;

import com.agridirect.inventory.dto.InventoryDtos.*;
import com.agridirect.inventory.entity.InventoryLedger;
import com.agridirect.inventory.service.InventoryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/inventory")
public class InventoryController {

    private final InventoryService inventoryService;

    public InventoryController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    @GetMapping
    public ResponseEntity<List<InventoryResponse>> list(
            @RequestParam(required = false) Long farmerId,
            @RequestParam(required = false) Boolean lowStockOnly) {
        return ResponseEntity.ok(inventoryService.list(farmerId, lowStockOnly));
    }

    @GetMapping("/product/{productId}")
    public ResponseEntity<InventoryResponse> getByProduct(@PathVariable Long productId) {
        return ResponseEntity.ok(inventoryService.getByProductId(productId));
    }

    @GetMapping("/product/{productId}/ledger")
    public ResponseEntity<List<InventoryLedger>> getLedger(@PathVariable Long productId) {
        return ResponseEntity.ok(inventoryService.getLedger(productId));
    }

    @PostMapping
    public ResponseEntity<InventoryResponse> initialize(@Valid @RequestBody InitInventoryRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(inventoryService.initialize(req));
    }

    @PostMapping("/product/{productId}/restock")
    public ResponseEntity<InventoryResponse> restock(@PathVariable Long productId, @Valid @RequestBody RestockRequest req) {
        return ResponseEntity.ok(inventoryService.restock(productId, req));
    }

    @PostMapping("/reserve")
    public ResponseEntity<InventoryResponse> reserve(@Valid @RequestBody StockOperationRequest req) {
        return ResponseEntity.ok(inventoryService.reserve(req));
    }

    @PostMapping("/commit")
    public ResponseEntity<InventoryResponse> commit(@Valid @RequestBody StockOperationRequest req) {
        return ResponseEntity.ok(inventoryService.commit(req));
    }

    @PostMapping("/release")
    public ResponseEntity<InventoryResponse> release(@Valid @RequestBody StockOperationRequest req) {
        return ResponseEntity.ok(inventoryService.release(req));
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of("service", "inventory-service", "status", "UP"));
    }
}
