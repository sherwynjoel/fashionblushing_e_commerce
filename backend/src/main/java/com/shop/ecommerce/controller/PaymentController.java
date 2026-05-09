package com.shop.ecommerce.controller;

import com.shop.ecommerce.dto.PaymentRequest;
import com.shop.ecommerce.entity.Payment;
import com.shop.ecommerce.service.PaymentService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    @PostMapping
    public ResponseEntity<Payment> makePayment(@RequestBody PaymentRequest paymentRequest) {
        return ResponseEntity.ok(paymentService.makePayment(paymentRequest.getOrderId(), paymentRequest.getAmount(), paymentRequest.getMethod()));
    }
}