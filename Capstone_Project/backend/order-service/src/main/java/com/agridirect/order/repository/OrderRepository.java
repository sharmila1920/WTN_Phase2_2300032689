package com.agridirect.order.repository;

import com.agridirect.order.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {
    Optional<Order> findByOrderNumber(String orderNumber);
    List<Order> findByBuyerIdOrderByCreatedAtDesc(Long buyerId);

    @Query("SELECT DISTINCT o FROM Order o JOIN o.items i WHERE i.farmerId = :farmerId ORDER BY o.createdAt DESC")
    List<Order> findOrdersForFarmer(@Param("farmerId") Long farmerId);
}
