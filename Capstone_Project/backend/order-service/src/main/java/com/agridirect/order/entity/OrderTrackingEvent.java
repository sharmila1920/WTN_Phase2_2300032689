package com.agridirect.order.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "order_tracking_events")
public class OrderTrackingEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    @JsonBackReference
    private Order order;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private OrderStatus status;

    @Column(length = 400)
    private String note;

    @Column(length = 140)
    private String location;

    @Column(nullable = false)
    private Instant timestamp = Instant.now();

    public OrderTrackingEvent() {
    }

    public OrderTrackingEvent(Order order, OrderStatus status, String note, String location) {
        this.order = order;
        this.status = status;
        this.note = note;
        this.location = location;
        this.timestamp = Instant.now();
    }

    public Long getId() { return id; }
    public Order getOrder() { return order; }
    public void setOrder(Order order) { this.order = order; }
    public OrderStatus getStatus() { return status; }
    public String getNote() { return note; }
    public String getLocation() { return location; }
    public Instant getTimestamp() { return timestamp; }
}
