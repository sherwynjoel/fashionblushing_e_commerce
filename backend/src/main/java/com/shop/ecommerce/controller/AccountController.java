package com.shop.ecommerce.controller;

import com.shop.ecommerce.dto.AddressRequest;
import com.shop.ecommerce.dto.PasswordChangeRequest;
import com.shop.ecommerce.dto.ProfileUpdateRequest;
import com.shop.ecommerce.dto.CustomerOrderResponse;
import com.shop.ecommerce.entity.Address;
import com.shop.ecommerce.entity.User;
import com.shop.ecommerce.service.AccountService;
import com.shop.ecommerce.service.AddressService;
import com.shop.ecommerce.service.JwtService;
import com.shop.ecommerce.service.OrderService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/account")
public class AccountController {
    private final AccountService accountService;
    private final AddressService addressService;
    private final JwtService jwtService;
    private final OrderService orderService;

    public AccountController(AccountService accountService, AddressService addressService, JwtService jwtService, OrderService orderService) {
        this.accountService = accountService;
        this.addressService = addressService;
        this.jwtService = jwtService;
        this.orderService = orderService;
    }

    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    @GetMapping("/profile")
    public ResponseEntity<User> getProfile(@RequestHeader("Authorization") String authHeader) {
        String token = authHeader.substring(7).trim();
        String email = jwtService.getEmailFromToken(token);
        User user = accountService.getUserProfile(email);
        return ResponseEntity.ok(user);
    }

    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    @PutMapping("/profile")
    public ResponseEntity<User> updateProfile(
            @RequestBody ProfileUpdateRequest request) {
        String email = jwtService.getEmailFromToken(request.getAccessToken());
        User updatedUser = accountService.updateProfile(email, request);
        return ResponseEntity.ok(updatedUser);
    }

    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    @PutMapping("/password")
    public ResponseEntity<?> changePassword(
            @RequestBody PasswordChangeRequest request) {
        String email = jwtService.getEmailFromToken(request.getAccessToken());
        accountService.changePassword(email, request);
        return ResponseEntity.ok("Password updated successfully");
    }

    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    @GetMapping("/orders")
    public ResponseEntity<List<CustomerOrderResponse>> getOrders(@RequestHeader("Authorization") String authHeader) {
        String token = authHeader.substring(7).trim();
        String email = jwtService.getEmailFromToken(token);
        List<CustomerOrderResponse> orders = orderService.getCustomerOrdersByEmail(email);
        return ResponseEntity.ok(orders);
    }

    // Address management endpoints
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    @GetMapping("/addresses")
    public ResponseEntity<List<Address>> getAddresses(String accessToken) {
        String email = jwtService.getEmailFromToken(accessToken);
        List<Address> addresses = addressService.getUserAddresses(email);
        return ResponseEntity.ok(addresses);
    }

    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    @PostMapping("/addresses")
    public ResponseEntity<Address> createAddress(
            @RequestBody AddressRequest request) {
        String email = jwtService.getEmailFromToken(request.getAccessToken());
        Address address = addressService.createAddress(email, request);
        return ResponseEntity.ok(address);
    }

    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    @PutMapping("/addresses/{id}")
    public ResponseEntity<Address> updateAddress(
            @PathVariable Long id,
            @RequestBody AddressRequest request) {
        String email = jwtService.getEmailFromToken(request.getAccessToken());
        Address address = addressService.updateAddress(email, id, request);
        return ResponseEntity.ok(address);
    }

    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    @DeleteMapping("/addresses/{id}")
    public ResponseEntity<?> deleteAddress(
            @PathVariable Long id,
            @RequestBody AddressRequest request) {
        String email = jwtService.getEmailFromToken(request.getAccessToken());
        addressService.deleteAddress(email, id);
        return ResponseEntity.ok("Address deleted successfully");
    }
}
