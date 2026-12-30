package com.agridirect.inventory.service;

import com.agridirect.inventory.dto.InventoryDtos.*;
import com.agridirect.inventory.entity.InventoryItem;
import com.agridirect.inventory.repository.InventoryLedgerRepository;
import com.agridirect.inventory.repository.InventoryRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class InventoryServiceTest {

    @Mock
    private InventoryRepository repository;
    @Mock
    private InventoryLedgerRepository ledgerRepository;
    @Mock
    private KafkaTemplate<String, Object> kafkaTemplate;

    private InventoryService service;

    @BeforeEach
    void setUp() {
        service = new InventoryService(repository, ledgerRepository, kafkaTemplate, "http://localhost:19999", false);
    }

    @Test
    void caseStudy_reserve50KgFrom100KgOrganicRice() {
        InventoryItem rice = new InventoryItem(1L, "Organic Rice", 1L, new BigDecimal("100.00"), new BigDecimal("25.00"));
        when(repository.findByProductId(1L)).thenReturn(Optional.of(rice));
        when(repository.save(any(InventoryItem.class))).thenAnswer(inv -> inv.getArgument(0));

        InventoryResponse res = service.reserve(new StockOperationRequest(1L, new BigDecimal("50.00"), "AGR-100001", "Retailer order"));

        assertEquals(0, new BigDecimal("50.00").compareTo(res.availableQuantityKg()));
        assertEquals(0, new BigDecimal("50.00").compareTo(res.reservedQuantityKg()));
        assertFalse(res.lowStock());
        verify(ledgerRepository, times(1)).save(any());
    }

    @Test
    void reserveMoreThanAvailable_throwsConflict() {
        InventoryItem rice = new InventoryItem(1L, "Organic Rice", 1L, new BigDecimal("30.00"), new BigDecimal("25.00"));
        when(repository.findByProductId(1L)).thenReturn(Optional.of(rice));

        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () ->
                service.reserve(new StockOperationRequest(1L, new BigDecimal("50.00"), "AGR-100002", "Too large")));
        assertEquals(409, ex.getStatusCode().value());
    }

    @Test
    void commitReservedStock_movesToSold() {
        InventoryItem rice = new InventoryItem(1L, "Organic Rice", 1L, new BigDecimal("50.00"), new BigDecimal("25.00"));
        rice.setReservedQuantityKg(new BigDecimal("50.00"));
        when(repository.findByProductId(1L)).thenReturn(Optional.of(rice));
        when(repository.save(any(InventoryItem.class))).thenAnswer(inv -> inv.getArgument(0));

        InventoryResponse res = service.commit(new StockOperationRequest(1L, new BigDecimal("50.00"), "AGR-100001", "Paid"));

        assertEquals(0, BigDecimal.ZERO.compareTo(res.reservedQuantityKg()));
        assertEquals(0, new BigDecimal("50.00").compareTo(res.soldQuantityKg()));
    }
}
