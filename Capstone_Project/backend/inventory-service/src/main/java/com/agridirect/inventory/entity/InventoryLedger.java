package com.agridirect.inventory.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "inventory_ledger")
public class InventoryLedger {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long productId;

    @Column(nullable = false, length = 30)
    private String action; // INITIALIZED, RESTOCKED, RESERVED, DEDUCTED, RELEASED

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal quantityChangeKg;

    @Column(length = 80)
    private String referenceId;

    @Column(length = 300)
    private String note;

    @Column(nullable = false)
    private Instant timestamp = Instant.now();

    public InventoryLedger() {
    }

    public InventoryLedger(Long productId, String action, BigDecimal quantityChangeKg, String referenceId, String note) {
        this.productId = productId;
        this.action = action;
        this.quantityChangeKg = quantityChangeKg;
        this.referenceId = referenceId;
        this.note = note;
        this.timestamp = Instant.now();
    }

    public Long getId() { return id; }
    public Long getProductId() { return productId; }
    public String getAction() { return action; }
    public BigDecimal getQuantityChangeKg() { return quantityChangeKg; }
    public String getReferenceId() { return referenceId; }
    public String getNote() { return note; }
    public Instant getTimestamp() { return timestamp; }
}
