package com.shop.ecommerce.dto;

import com.shop.ecommerce.enums.OrderStatus;

public class OrderStatusRequest {
    private OrderStatus status;

    public OrderStatus getStatus() {
        return status;
    }

    public void setStatus(OrderStatus status) {
        this.status = status;
    }
}
