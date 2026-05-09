package com.shop.ecommerce.dto;

import java.math.BigDecimal;
import java.util.List;

public class OrderCreationRequest {
    private String customerEmail;
    private List<OrderItemRequest> items;
    private AddressRequest shippingAddress;
    private AddressRequest billingAddress;
    private PaymentRequest payment;

    // Constructors
    public OrderCreationRequest() {}

    public OrderCreationRequest(String customerEmail, List<OrderItemRequest> items, 
                              AddressRequest shippingAddress, AddressRequest billingAddress, 
                              PaymentRequest payment) {
        this.customerEmail = customerEmail;
        this.items = items;
        this.shippingAddress = shippingAddress;
        this.billingAddress = billingAddress;
        this.payment = payment;
    }

    // Getters and Setters
    public String getCustomerEmail() { return customerEmail; }
    public void setCustomerEmail(String customerEmail) { this.customerEmail = customerEmail; }

    public List<OrderItemRequest> getItems() { return items; }
    public void setItems(List<OrderItemRequest> items) { this.items = items; }

    public AddressRequest getShippingAddress() { return shippingAddress; }
    public void setShippingAddress(AddressRequest shippingAddress) { this.shippingAddress = shippingAddress; }

    public AddressRequest getBillingAddress() { return billingAddress; }
    public void setBillingAddress(AddressRequest billingAddress) { this.billingAddress = billingAddress; }

    public PaymentRequest getPayment() { return payment; }
    public void setPayment(PaymentRequest payment) { this.payment = payment; }

    // Inner classes
    public static class OrderItemRequest {
        private Long productId;
        private Integer quantity;

        public OrderItemRequest() {}

        public OrderItemRequest(Long productId, Integer quantity) {
            this.productId = productId;
            this.quantity = quantity;
        }

        public Long getProductId() { return productId; }
        public void setProductId(Long productId) { this.productId = productId; }

        public Integer getQuantity() { return quantity; }
        public void setQuantity(Integer quantity) { this.quantity = quantity; }
    }

    public static class PaymentRequest {
        private BigDecimal amount;
        private String method;
        private String status;

        public PaymentRequest() {}

        public PaymentRequest(BigDecimal amount, String method, String status) {
            this.amount = amount;
            this.method = method;
            this.status = status;
        }

        public BigDecimal getAmount() { return amount; }
        public void setAmount(BigDecimal amount) { this.amount = amount; }

        public String getMethod() { return method; }
        public void setMethod(String method) { this.method = method; }

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }
}
