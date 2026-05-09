package com.shop.ecommerce.controller;

import com.shop.ecommerce.dto.AdminOrderResponse;
import com.shop.ecommerce.dto.OrderStatusRequest;
import com.shop.ecommerce.entity.Order;
import com.shop.ecommerce.service.AdminOrderService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/orders")
public class AdminOrderController {

    private final AdminOrderService adminOrderService;

    public AdminOrderController(AdminOrderService adminOrderService) {
        this.adminOrderService = adminOrderService;
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public ResponseEntity<List<AdminOrderResponse>> getAllOrders() {
        List<AdminOrderResponse> orders = adminOrderService.getAllOrdersForAdmin();
        return ResponseEntity.ok(orders);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/{id}")
    public ResponseEntity<AdminOrderResponse> getOrder(@PathVariable Long id) {
        AdminOrderResponse order = adminOrderService.getOrderForAdmin(id);
        return ResponseEntity.ok(order);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping("/{id}/status")
    public ResponseEntity<Order> updateOrderStatus(@PathVariable Long id, @RequestBody OrderStatusRequest statusRequest) {
        try {
            System.out.println("AdminOrderController: Received request to update order " + id + " status to " + statusRequest.getStatus());
            System.out.println("AdminOrderController: Current authentication: " + org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication());
            Order updatedOrder = adminOrderService.updateOrderStatus(id, statusRequest.getStatus());
            System.out.println("AdminOrderController: Order status updated successfully");
            return ResponseEntity.ok(updatedOrder);
        } catch (Exception e) {
            System.err.println("AdminOrderController: Failed to update order status: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).build();
        }
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteOrder(@PathVariable Long id) {
        try {
            System.out.println("AdminOrderController: Received request to delete order " + id);
            System.out.println("AdminOrderController: Current authentication: " + org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication());
            adminOrderService.deleteOrder(id);
            System.out.println("AdminOrderController: Order deleted successfully");
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            System.err.println("AdminOrderController: Failed to delete order: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).build();
        }
    }
}
