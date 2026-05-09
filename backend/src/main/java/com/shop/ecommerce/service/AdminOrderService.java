package com.shop.ecommerce.service;

import com.shop.ecommerce.dto.AdminOrderResponse;
import com.shop.ecommerce.entity.Address;
import com.shop.ecommerce.entity.Order;
import com.shop.ecommerce.entity.OrderItem;
import com.shop.ecommerce.entity.Payment;
import com.shop.ecommerce.entity.Product;
import com.shop.ecommerce.entity.User;
import com.shop.ecommerce.enums.OrderStatus;
import com.shop.ecommerce.repository.OrderRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdminOrderService {

    private final OrderRepository orderRepository;

    public AdminOrderService(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    public List<AdminOrderResponse> getAllOrdersForAdmin() {
        List<Order> orders = orderRepository.findAll();
        return orders.stream()
                .map(this::convertToAdminOrderResponse)
                .collect(Collectors.toList());
    }

    public AdminOrderResponse getOrderForAdmin(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        return convertToAdminOrderResponse(order);
    }

    public Order updateOrderStatus(Long orderId, OrderStatus status) {
        System.out.println("AdminOrderService: Updating order " + orderId + " status to " + status);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + orderId));
        order.setStatus(status);
        Order savedOrder = orderRepository.save(order);
        System.out.println("AdminOrderService: Order status updated successfully");
        return savedOrder;
    }

    public void deleteOrder(Long orderId) {
        System.out.println("AdminOrderService: Deleting order " + orderId);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + orderId));
        orderRepository.delete(order);
        System.out.println("AdminOrderService: Order deleted successfully");
    }

    private AdminOrderResponse convertToAdminOrderResponse(Order order) {
        AdminOrderResponse response = new AdminOrderResponse();
        
        // Basic order information
        response.setId(order.getId());
        response.setOrderDate(order.getOrderDate());
        response.setTotalAmount(order.getTotalAmount());
        response.setStatus(order.getStatus());
        
        // Customer information
        User user = order.getUser();
        if (user != null) {
            response.setCustomerEmail(user.getEmail());
            response.setCustomerName(user.getFirstName() + " " + user.getLastName());
            response.setCustomerPhone(user.getPhoneNumber());
        } else {
            response.setCustomerEmail(order.getCustomerEmail());
            response.setCustomerName("Guest Customer");
            response.setCustomerPhone("N/A");
        }
        
        // Order items
        List<AdminOrderResponse.OrderItemResponse> itemResponses = order.getItems().stream()
                .map(this::convertToOrderItemResponse)
                .collect(Collectors.toList());
        response.setItems(itemResponses);
        
        // Payment information
        Payment payment = order.getPayment();
        if (payment != null) {
            AdminOrderResponse.PaymentResponse paymentResponse = new AdminOrderResponse.PaymentResponse();
            paymentResponse.setId(payment.getId());
            paymentResponse.setAmount(payment.getAmount());
            paymentResponse.setStatus(payment.getStatus().toString());
            paymentResponse.setMethod(payment.getPaymentMethod().toString());
            paymentResponse.setPaymentDate(payment.getPaymentDate());
            response.setPayment(paymentResponse);
        }
        
        // Shipping address
        Address shippingAddress = order.getShippingAddress();
        if (shippingAddress != null) {
            response.setShippingAddress(convertToAddressResponse(shippingAddress));
        }
        
        // Billing address
        Address billingAddress = order.getBillingAddress();
        if (billingAddress != null) {
            response.setBillingAddress(convertToAddressResponse(billingAddress));
        }
        
        return response;
    }

    private AdminOrderResponse.OrderItemResponse convertToOrderItemResponse(OrderItem orderItem) {
        AdminOrderResponse.OrderItemResponse response = new AdminOrderResponse.OrderItemResponse();
        
        response.setId(orderItem.getId());
        response.setQuantity(orderItem.getQuantity());
        response.setUnitPrice(orderItem.getUnitPrice());
        response.setTotalPrice(orderItem.getUnitPrice().multiply(new BigDecimal(orderItem.getQuantity())));
        
        Product product = orderItem.getProduct();
        if (product != null) {
            response.setProductId(product.getId());
            response.setProductName(product.getName());
            response.setProductImage(product.getImageUrl());
        }
        
        return response;
    }

    private AdminOrderResponse.AddressResponse convertToAddressResponse(Address address) {
        AdminOrderResponse.AddressResponse response = new AdminOrderResponse.AddressResponse();
        
        response.setId(address.getId());
        response.setFirstName(address.getFirstName());
        response.setLastName(address.getLastName());
        response.setStreet(address.getStreet());
        response.setCity(address.getCity());
        response.setState(address.getState());
        response.setZipCode(address.getZipCode());
        response.setCountry(address.getCountry());
        response.setPhoneNumber(address.getPhoneNumber());
        response.setType(address.getType().toString());
        
        return response;
    }
}
