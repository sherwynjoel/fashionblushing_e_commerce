package com.shop.ecommerce.service;

import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.shop.ecommerce.dto.RazorpayOrderRequest;
import com.shop.ecommerce.dto.RazorpayOrderResponse;
import com.shop.ecommerce.dto.RazorpayPaymentVerificationRequest;
import com.shop.ecommerce.entity.Payment;
import com.shop.ecommerce.enums.PaymentStatus;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.Base64;

@Service
public class RazorpayService {

    private final RazorpayClient razorpayClient;
    private final PaymentService paymentService;

    @Value("${razorpay.key.secret:}")
    private String razorpayKeySecret;

    public RazorpayService(RazorpayClient razorpayClient, PaymentService paymentService) {
        this.razorpayClient = razorpayClient;
        this.paymentService = paymentService;
    }

    public RazorpayOrderResponse createOrder(RazorpayOrderRequest request) throws RazorpayException {
        try {
            JSONObject orderRequest = new JSONObject();
            
            // Convert amount to paise (multiply by 100)
            int amountInPaise = request.getAmount().multiply(new BigDecimal(100)).intValue();
            
            orderRequest.put("amount", amountInPaise);
            orderRequest.put("currency", request.getCurrency());
            orderRequest.put("receipt", request.getReceipt());
            
            if (request.getNotes() != null && !request.getNotes().isEmpty()) {
                JSONObject notes = new JSONObject();
                notes.put("order_id", request.getReceipt());
                orderRequest.put("notes", notes);
            }

            System.out.println("Creating Razorpay order with request: " + orderRequest.toString());
            Order order = razorpayClient.orders.create(orderRequest);
            System.out.println("Razorpay order created successfully: " + order.toString());
            
            RazorpayOrderResponse response = new RazorpayOrderResponse();
            response.setId(getStringValue(order, "id"));
            response.setEntity(getStringValue(order, "entity"));
            response.setAmount(getIntValue(order, "amount"));
            response.setAmount_paid(getStringValue(order, "amount_paid"));
            response.setAmount_due(getStringValue(order, "amount_due"));
            response.setCurrency(getStringValue(order, "currency"));
            response.setReceipt(getStringValue(order, "receipt"));
            response.setStatus(getStringValue(order, "status"));
            response.setAttempts(getIntValue(order, "attempts"));
            response.setCreated_at(getLongValue(order, "created_at"));
            
            return response;
        } catch (Exception e) {
            System.err.println("Error creating Razorpay order: " + e.getMessage());
            e.printStackTrace();
            throw new RazorpayException("Failed to create Razorpay order: " + e.getMessage());
        }
    }

    /**
     * Verifies the Razorpay payment signature to ensure the payment data is authentic
     * and hasn't been tampered with during transmission.
     * 
     * @param request The payment verification request containing order ID, payment ID, and signature
     * @return true if the signature is valid, false otherwise
     */
    public boolean verifyPayment(RazorpayPaymentVerificationRequest request) {
        try {
            // Validate input parameters
            if (request.getRazorpay_order_id() == null || request.getRazorpay_payment_id() == null || 
                request.getRazorpay_signature() == null || razorpayKeySecret == null) {
                System.err.println("Payment verification failed - missing required parameters");
                return false;
            }
            
            // Create the data string for signature verification
            // Format: razorpay_order_id|razorpay_payment_id
            String data = request.getRazorpay_order_id() + "|" + request.getRazorpay_payment_id();
            
            // Generate signature using HMAC SHA256
            String generatedSignature = calculateSignature(data, razorpayKeySecret);
            
            // Use constant-time comparison to prevent timing attacks
            boolean isValid = constantTimeEquals(generatedSignature, request.getRazorpay_signature());
            
            if (isValid) {
                System.out.println("Signature verification successful for payment: " + request.getRazorpay_payment_id());
            } else {
                System.err.println("Signature verification failed for payment: " + request.getRazorpay_payment_id());
                System.err.println("Expected signature: " + generatedSignature);
                System.err.println("Received signature: " + request.getRazorpay_signature());
            }
            
            return isValid;
        } catch (Exception e) {
            System.err.println("Error during payment verification: " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }

    private String calculateSignature(String data, String secret) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        SecretKeySpec secretKeySpec = new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
        mac.init(secretKeySpec);
        byte[] signature = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
        return Base64.getEncoder().encodeToString(signature);
    }
    
    /**
     * Performs constant-time comparison of two strings to prevent timing attacks
     * @param a first string
     * @param b second string
     * @return true if strings are equal, false otherwise
     */
    private boolean constantTimeEquals(String a, String b) {
        if (a == null || b == null) {
            return a == b;
        }
        
        if (a.length() != b.length()) {
            return false;
        }
        
        int result = 0;
        for (int i = 0; i < a.length(); i++) {
            result |= a.charAt(i) ^ b.charAt(i);
        }
        
        return result == 0;
    }

    private String getStringValue(Order order, String key) {
        Object value = order.get(key);
        return value != null ? value.toString() : null;
    }

    private Integer getIntValue(Order order, String key) {
        Object value = order.get(key);
        if (value instanceof Integer) {
            return (Integer) value;
        } else if (value instanceof Number) {
            return ((Number) value).intValue();
        } else if (value != null) {
            try {
                return Integer.parseInt(value.toString());
            } catch (NumberFormatException e) {
                return 0;
            }
        }
        return 0;
    }

    private Long getLongValue(Order order, String key) {
        Object value = order.get(key);
        if (value instanceof Long) {
            return (Long) value;
        } else if (value instanceof Number) {
            return ((Number) value).longValue();
        } else if (value != null) {
            try {
                return Long.parseLong(value.toString());
            } catch (NumberFormatException e) {
                return 0L;
            }
        }
        return 0L;
    }

    /**
     * Processes payment verification by validating the Razorpay signature and updating
     * the payment status accordingly. This method performs comprehensive validation
     * including signature verification, field validation, and proper error handling.
     * 
     * @param request The payment verification request from Razorpay
     * @return The updated Payment entity with the final status
     * @throws RuntimeException if payment verification fails due to system errors
     */
    public Payment processPaymentVerification(RazorpayPaymentVerificationRequest request) {
        try {
            System.out.println("Processing payment verification for order: " + request.getOrderId());
            System.out.println("Razorpay payment ID: " + request.getRazorpay_payment_id());
            System.out.println("Razorpay order ID: " + request.getRazorpay_order_id());
            System.out.println("Razorpay signature: " + request.getRazorpay_signature());
            
            // Validate required fields
            if (request.getRazorpay_order_id() == null || request.getRazorpay_order_id().trim().isEmpty()) {
                System.err.println("Payment verification failed - missing Razorpay order ID");
                return paymentService.updatePaymentStatus(request.getOrderId(), PaymentStatus.FAILED, null);
            }
            
            if (request.getRazorpay_payment_id() == null || request.getRazorpay_payment_id().trim().isEmpty()) {
                System.err.println("Payment verification failed - missing Razorpay payment ID");
                return paymentService.updatePaymentStatus(request.getOrderId(), PaymentStatus.FAILED, null);
            }
            
            if (request.getRazorpay_signature() == null || request.getRazorpay_signature().trim().isEmpty()) {
                System.err.println("Payment verification failed - missing Razorpay signature");
                return paymentService.updatePaymentStatus(request.getOrderId(), PaymentStatus.FAILED, null);
            }
            
            if (razorpayKeySecret == null || razorpayKeySecret.trim().isEmpty()) {
                System.err.println("Payment verification failed - Razorpay secret key not configured");
                return paymentService.updatePaymentStatus(request.getOrderId(), PaymentStatus.FAILED, null);
            }
            
            // Perform signature verification
            boolean isSignatureValid = verifyPayment(request);
            
            if (isSignatureValid) {
                System.out.println("Payment verification successful - signature is valid");
                // Payment is verified, update the payment status
                return paymentService.updatePaymentStatus(request.getOrderId(), PaymentStatus.SUCCESS, request.getRazorpay_payment_id());
            } else {
                System.err.println("Payment verification failed - invalid signature");
                // Payment verification failed due to invalid signature
                return paymentService.updatePaymentStatus(request.getOrderId(), PaymentStatus.FAILED, null);
            }
        } catch (Exception e) {
            System.err.println("Error in payment verification: " + e.getMessage());
            e.printStackTrace();
            // Update payment status to failed due to exception
            try {
                return paymentService.updatePaymentStatus(request.getOrderId(), PaymentStatus.FAILED, null);
            } catch (Exception updateException) {
                System.err.println("Failed to update payment status after verification error: " + updateException.getMessage());
                throw new RuntimeException("Payment verification failed: " + e.getMessage());
            }
        }
    }
}
