package com.agridirect.inventory.config;

import com.agridirect.inventory.entity.InventoryItem;
import com.agridirect.inventory.entity.InventoryLedger;
import com.agridirect.inventory.repository.InventoryLedgerRepository;
import com.agridirect.inventory.repository.InventoryRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Component
public class DataSeeder implements CommandLineRunner {

    private final InventoryRepository repository;
    private final InventoryLedgerRepository ledgerRepository;

    public DataSeeder(InventoryRepository repository, InventoryLedgerRepository ledgerRepository) {
        this.repository = repository;
        this.ledgerRepository = ledgerRepository;
    }

    @Override
    public void run(String... args) {
        Map<String, String> genericRenames = Map.of(
                "Organic Sona Masoori Rice", "Organic Rice",
                "Organic Basmati Rice (Aged)", "Basmati Rice",
                "Sharbati Golden Wheat", "Whole Wheat",
                "Heirloom Vine Tomatoes", "Fresh Tomatoes",
                "Crisp Red Onions (Grade A)", "Red Onions",
                "Seedless Green Grapes", "Green Grapes",
                "Unpolished Organic Toor Dal", "Toor Dal",
                "Lakadong High-Curcumin Turmeric", "Turmeric Powder"
        );
        repository.findAll().forEach(i -> {
            String next = genericRenames.get(i.getProductName());
            if (next != null) {
                i.setProductName(next);
                repository.save(i);
            }
        });

        if (repository.count() > 0) return;

        List<InventoryItem> items = List.of(
                new InventoryItem(1L, "Organic Rice", 1L, new BigDecimal("100.00"), new BigDecimal("25.00")),
                new InventoryItem(2L, "Basmati Rice", 1L, new BigDecimal("250.00"), new BigDecimal("40.00")),
                new InventoryItem(3L, "Whole Wheat", 2L, new BigDecimal("300.00"), new BigDecimal("50.00")),
                new InventoryItem(4L, "Fresh Tomatoes", 2L, new BigDecimal("180.00"), new BigDecimal("30.00")),
                new InventoryItem(5L, "Red Onions", 2L, new BigDecimal("500.00"), new BigDecimal("80.00")),
                new InventoryItem(6L, "Green Grapes", 2L, new BigDecimal("120.00"), new BigDecimal("25.00")),
                new InventoryItem(7L, "Toor Dal", 1L, new BigDecimal("150.00"), new BigDecimal("30.00")),
                new InventoryItem(8L, "Turmeric Powder", 1L, new BigDecimal("60.00"), new BigDecimal("15.00"))
        );
        repository.saveAll(items);
        for (InventoryItem i : items) {
            ledgerRepository.save(new InventoryLedger(i.getProductId(), "INITIALIZED", i.getAvailableQuantityKg(), "SEED", "Opening harvest inventory"));
        }
    }
}
