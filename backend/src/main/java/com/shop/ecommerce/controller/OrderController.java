package com.shop.ecommerce.controller;

import com.shop.ecommerce.dto.OrderCreationRequest;
import com.shop.ecommerce.dto.OrderStatusRequest;
import com.shop.ecommerce.entity.Order;
import com.shop.ecommerce.service.OrderService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    // Public endpoint for order creation (like inquiries)
    @PostMapping
    public ResponseEntity<Order> createOrder(@RequestBody OrderCreationRequest orderRequest) {
        Order createdOrder = orderService.createOrderFromRequest(orderRequest);
        return ResponseEntity.ok(createdOrder);
    }

    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    @GetMapping
    public ResponseEntity<List<Order>> getOrders() {
        return ResponseEntity.ok(orderService.listOrders());
    }

    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    @GetMapping("/{id}")
    public ResponseEntity<Order> getOrder(@PathVariable Long id) {
        return ResponseEntity.ok(orderService.getOrder(id));
    }

    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    @PatchMapping("/{id}/status")
    public ResponseEntity<Order> updateOrderStatus(@PathVariable Long id, @RequestBody OrderStatusRequest statusRequest) {
        return ResponseEntity.ok(orderService.updateOrderStatus(id, statusRequest.getStatus()));
    }
}
