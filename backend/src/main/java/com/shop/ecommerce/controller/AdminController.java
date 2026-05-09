package com.shop.ecommerce.controller;

import com.shop.ecommerce.entity.User;
import com.shop.ecommerce.service.AdminService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/customers")
    public ResponseEntity<List<User>> getAllCustomers() {
        List<User> customers = adminService.getAllCustomers();
        return ResponseEntity.ok(customers);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/customers/{id}")
    public ResponseEntity<User> getCustomerById(@PathVariable Long id) {
        User customer = adminService.getCustomerById(id);
        return ResponseEntity.ok(customer);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/customers")
    public ResponseEntity<User> createCustomer(@RequestBody User customer) {
        User createdCustomer = adminService.createCustomer(customer);
        return ResponseEntity.ok(createdCustomer);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/customers/{id}")
    public ResponseEntity<User> updateCustomer(@PathVariable Long id, @RequestBody User customer) {
        User updatedCustomer = adminService.updateCustomer(id, customer);
        return ResponseEntity.ok(updatedCustomer);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/customers/{id}")
    public ResponseEntity<Void> deleteCustomer(@PathVariable Long id) {
        adminService.deleteCustomer(id);
        return ResponseEntity.noContent().build();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping("/customers/{id}/status")
    public ResponseEntity<User> updateCustomerStatus(@PathVariable Long id, @RequestBody boolean enabled) {
        User updatedCustomer = adminService.updateCustomerStatus(id, enabled);
        return ResponseEntity.ok(updatedCustomer);
    }
}
