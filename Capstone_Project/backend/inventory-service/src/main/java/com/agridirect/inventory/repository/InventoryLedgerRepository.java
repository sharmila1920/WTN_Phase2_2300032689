package com.agridirect.inventory.repository;

import com.agridirect.inventory.entity.InventoryLedger;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InventoryLedgerRepository extends JpaRepository<InventoryLedger, Long> {
    List<InventoryLedger> findByProductIdOrderByTimestampDesc(Long productId);
}
