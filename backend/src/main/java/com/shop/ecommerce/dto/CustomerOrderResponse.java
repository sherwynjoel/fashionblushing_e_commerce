package com.shop.ecommerce.dto;

import com.shop.ecommerce.enums.OrderStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class CustomerOrderResponse {
    private Long id;
    private String orderNumber;
    private String customerEmail;
    private LocalDateTime orderDate;
    private BigDecimal totalAmount;
    private OrderStatus status;
    private List<CustomerOrderItemResponse> items;
    private CustomerPaymentResponse payment;
    private CustomerAddressResponse shippingAddress;
    private CustomerAddressResponse billingAddress;

    // Constructors
    public CustomerOrderResponse() {}

    public CustomerOrderResponse(Long id, String orderNumber, String customerEmail,
                               LocalDateTime orderDate, BigDecimal totalAmount, OrderStatus status,
                               List<CustomerOrderItemResponse> items, CustomerPaymentResponse payment,
                               CustomerAddressResponse shippingAddress, CustomerAddressResponse billingAddress) {
        this.id = id;
        this.orderNumber = orderNumber;
        this.customerEmail = customerEmail;
        this.orderDate = orderDate;
        this.totalAmount = totalAmount;
        this.status = status;
        this.items = items;
        this.payment = payment;
        this.shippingAddress = shippingAddress;
        this.billingAddress = billingAddress;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getOrderNumber() { return orderNumber; }
    public void setOrderNumber(String orderNumber) { this.orderNumber = orderNumber; }

    public String getCustomerEmail() { return customerEmail; }
    public void setCustomerEmail(String customerEmail) { this.customerEmail = customerEmail; }

    public LocalDateTime getOrderDate() { return orderDate; }
    public void setOrderDate(LocalDateTime orderDate) { this.orderDate = orderDate; }

    public BigDecimal getTotalAmount() { return totalAmount; }
    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }

    public OrderStatus getStatus() { return status; }
    public void setStatus(OrderStatus status) { this.status = status; }

    public List<CustomerOrderItemResponse> getItems() { return items; }
    public void setItems(List<CustomerOrderItemResponse> items) { this.items = items; }

    public CustomerPaymentResponse getPayment() { return payment; }
    public void setPayment(CustomerPaymentResponse payment) { this.payment = payment; }

    public CustomerAddressResponse getShippingAddress() { return shippingAddress; }
    public void setShippingAddress(CustomerAddressResponse shippingAddress) { this.shippingAddress = shippingAddress; }

    public CustomerAddressResponse getBillingAddress() { return billingAddress; }
    public void setBillingAddress(CustomerAddressResponse billingAddress) { this.billingAddress = billingAddress; }
}
