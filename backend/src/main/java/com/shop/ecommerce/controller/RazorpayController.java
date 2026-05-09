package com.shop.ecommerce.controller;

import com.shop.ecommerce.dto.RazorpayOrderRequest;
import com.shop.ecommerce.dto.RazorpayOrderResponse;
import com.shop.ecommerce.dto.RazorpayPaymentVerificationRequest;
import com.shop.ecommerce.entity.Payment;
import com.shop.ecommerce.service.RazorpayService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/razorpay")
public class RazorpayController {

    private final RazorpayService razorpayService;

    public RazorpayController(RazorpayService razorpayService) {
        this.razorpayService = razorpayService;
    }

    @PostMapping("/create-order")
    public ResponseEntity<RazorpayOrderResponse> createOrder(@RequestBody RazorpayOrderRequest request) {
        try {
            RazorpayOrderResponse response = razorpayService.createOrder(request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().build();
        }
    }

    @PostMapping("/verify-payment")
    public ResponseEntity<Payment> verifyPayment(@RequestBody RazorpayPaymentVerificationRequest request) {
        try {
            Payment payment = razorpayService.processPaymentVerification(request);
            return ResponseEntity.ok(payment);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().build();
        }
    }
}

