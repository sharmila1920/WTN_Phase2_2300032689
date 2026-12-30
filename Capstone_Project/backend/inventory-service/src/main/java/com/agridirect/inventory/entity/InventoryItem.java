package com.agridirect.inventory.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "inventory_items", uniqueConstraints = @UniqueConstraint(columnNames = "productId"))
public class InventoryItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private Long productId;

    @Column(nullable = false, length = 160)
    private String productName;

    @Column(nullable = false)
    private Long farmerId;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal availableQuantityKg = BigDecimal.ZERO;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal reservedQuantityKg = BigDecimal.ZERO;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal soldQuantityKg = BigDecimal.ZERO;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal lowStockThresholdKg = new BigDecimal("20.00");

    @Column(nullable = false)
    private Instant updatedAt = Instant.now();

    public InventoryItem() {
    }

    public InventoryItem(Long productId, String productName, Long farmerId, BigDecimal availableQuantityKg, BigDecimal lowStockThresholdKg) {
        this.productId = productId;
        this.productName = productName;
        this.farmerId = farmerId;
        this.availableQuantityKg = availableQuantityKg;
        this.reservedQuantityKg = BigDecimal.ZERO;
        this.soldQuantityKg = BigDecimal.ZERO;
        this.lowStockThresholdKg = lowStockThresholdKg != null ? lowStockThresholdKg : new BigDecimal("20.00");
        this.updatedAt = Instant.now();
    }

    public boolean isLowStock() {
        return availableQuantityKg.compareTo(lowStockThresholdKg) <= 0;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getProductId() { return productId; }
    public void setProductId(Long productId) { this.productId = productId; }
    public String getProductName() { return productName; }
    public void setProductName(String productName) { this.productName = productName; }
    public Long getFarmerId() { return farmerId; }
    public void setFarmerId(Long farmerId) { this.farmerId = farmerId; }
    public BigDecimal getAvailableQuantityKg() { return availableQuantityKg; }
    public void setAvailableQuantityKg(BigDecimal availableQuantityKg) { this.availableQuantityKg = availableQuantityKg; }
    public BigDecimal getReservedQuantityKg() { return reservedQuantityKg; }
    public void setReservedQuantityKg(BigDecimal reservedQuantityKg) { this.reservedQuantityKg = reservedQuantityKg; }
    public BigDecimal getSoldQuantityKg() { return soldQuantityKg; }
    public void setSoldQuantityKg(BigDecimal soldQuantityKg) { this.soldQuantityKg = soldQuantityKg; }
    public BigDecimal getLowStockThresholdKg() { return lowStockThresholdKg; }
    public void setLowStockThresholdKg(BigDecimal lowStockThresholdKg) { this.lowStockThresholdKg = lowStockThresholdKg; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
