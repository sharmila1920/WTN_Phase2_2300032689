package com.agridirect.product.controller;

import com.agridirect.product.dto.ProductDtos.*;
import com.agridirect.product.entity.Category;
import com.agridirect.product.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping("/api/categories")
    public ResponseEntity<List<Category>> listCategories() {
        return ResponseEntity.ok(productService.listCategories());
    }

    @GetMapping("/api/products")
    public ResponseEntity<List<ProductResponse>> searchProducts(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Boolean organic,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Long farmerId,
            @RequestParam(defaultValue = "newest") String sort) {
        return ResponseEntity.ok(productService.search(q, categoryId, category, organic, minPrice, maxPrice, farmerId, sort));
    }

    @GetMapping("/api/products/{id}")
    public ResponseEntity<ProductResponse> getProduct(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getById(id));
    }

    @PostMapping("/api/products")
    public ResponseEntity<ProductResponse> createProduct(
            @Valid @RequestBody ProductRequest request,
            @RequestHeader(value = "X-User-Id", required = false) Long userId,
            @RequestHeader(value = "X-User-Name", required = false) String userName) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productService.create(request, userId, userName));
    }

    @PutMapping("/api/products/{id}")
    public ResponseEntity<ProductResponse> updateProduct(
            @PathVariable Long id,
            @Valid @RequestBody ProductRequest request,
            @RequestHeader(value = "X-User-Id", required = false) Long userId,
            @RequestHeader(value = "X-User-Role", required = false) String role) {
        return ResponseEntity.ok(productService.update(id, request, userId, role));
    }

    @PatchMapping("/api/products/{id}/price")
    public ResponseEntity<ProductResponse> updatePrice(
            @PathVariable Long id,
            @Valid @RequestBody PriceUpdateRequest request,
            @RequestHeader(value = "X-User-Id", required = false) Long userId,
            @RequestHeader(value = "X-User-Role", required = false) String role) {
        return ResponseEntity.ok(productService.updatePrice(id, request.pricePerKg(), userId, role));
    }

    @PatchMapping("/api/products/{id}/stock")
    public ResponseEntity<ProductResponse> syncStock(
            @PathVariable Long id,
            @Valid @RequestBody StockSyncRequest request) {
        return ResponseEntity.ok(productService.syncStock(id, request));
    }

    @DeleteMapping("/api/products/{id}")
    public ResponseEntity<Void> deleteProduct(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Id", required = false) Long userId,
            @RequestHeader(value = "X-User-Role", required = false) String role) {
        productService.delete(id, userId, role);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/api/products/health")
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of("service", "product-service", "status", "UP"));
    }
}
