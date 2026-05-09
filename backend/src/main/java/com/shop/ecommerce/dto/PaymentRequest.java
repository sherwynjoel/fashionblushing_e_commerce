package com.shop.ecommerce.dto;

import java.math.BigDecimal;

import com.shop.ecommerce.enums.PaymentMethod;

public class PaymentRequest {
    private Long orderId;
    private BigDecimal amount;
    private PaymentMethod method;

    public Long getOrderId() {
        return orderId;
    }

    public void setOrderId(Long orderId) {
        this.orderId = orderId;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public PaymentMethod getMethod() {
        return method;
    }

    public void setMethod(PaymentMethod method) {
        this.method = method;
    }
}
