package com.shop.ecommerce.service;

import com.shop.ecommerce.dto.OrderCreationRequest;
import com.shop.ecommerce.dto.CustomerOrderResponse;
import com.shop.ecommerce.dto.CustomerOrderItemResponse;
import com.shop.ecommerce.dto.CustomerPaymentResponse;
import com.shop.ecommerce.dto.CustomerAddressResponse;
import com.shop.ecommerce.entity.*;
import com.shop.ecommerce.enums.OrderStatus;
import com.shop.ecommerce.enums.PaymentMethod;
import com.shop.ecommerce.enums.PaymentStatus;
import com.shop.ecommerce.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final AddressRepository addressRepository;

    public OrderService(OrderRepository orderRepository, ProductRepository productRepository,
                       UserRepository userRepository, AddressRepository addressRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.addressRepository = addressRepository;
    }

    public Order createOrder(Order order) {
        BigDecimal total = BigDecimal.ZERO;

        for (OrderItem item : order.getItems()) {
            Product product = productRepository.findById(item.getProduct().getId())
                    .orElseThrow(() -> new RuntimeException("Product not found"));

            item.setOrder(order);
            item.setProduct(product);
            item.setUnitPrice(product.getPrice());

            BigDecimal itemTotal = product.getPrice().multiply(new BigDecimal(item.getQuantity()));
            total = total.add(itemTotal);
        }
        
        order.setTotalAmount(total);
        order.setStatus(OrderStatus.PENDING);
        return orderRepository.save(order);
    }

    public List<Order> listOrders() {
        return orderRepository.findAll();
    }

    public List<Order> getOrdersByUserEmail(String email) {
        return orderRepository.findByCustomerEmailOrderByOrderDateDesc(email);
    }

    public List<CustomerOrderResponse> getCustomerOrdersByEmail(String email) {
        List<Order> orders = orderRepository.findByCustomerEmailOrderByOrderDateDesc(email);
        return orders.stream()
                .map(this::convertToCustomerOrderResponse)
                .collect(Collectors.toList());
    }

    private CustomerOrderResponse convertToCustomerOrderResponse(Order order) {
        CustomerOrderResponse response = new CustomerOrderResponse();
        response.setId(order.getId());
        response.setOrderNumber("ORD-" + String.format("%06d", order.getId()));
        response.setCustomerEmail(order.getCustomerEmail());
        response.setOrderDate(order.getOrderDate());
        response.setTotalAmount(order.getTotalAmount());
        response.setStatus(order.getStatus());

        // Convert order items
        List<CustomerOrderItemResponse> itemResponses = order.getItems().stream()
                .map(this::convertToCustomerOrderItemResponse)
                .collect(Collectors.toList());
        response.setItems(itemResponses);

        // Convert payment
        if (order.getPayment() != null) {
            response.setPayment(convertToCustomerPaymentResponse(order.getPayment()));
        }

        // Convert shipping address
        if (order.getShippingAddress() != null) {
            response.setShippingAddress(convertToCustomerAddressResponse(order.getShippingAddress()));
        }

        // Convert billing address
        if (order.getBillingAddress() != null) {
            response.setBillingAddress(convertToCustomerAddressResponse(order.getBillingAddress()));
        }

        return response;
    }

    private CustomerOrderItemResponse convertToCustomerOrderItemResponse(OrderItem item) {
        CustomerOrderItemResponse response = new CustomerOrderItemResponse();
        response.setId(item.getId());
        response.setProductName(item.getProduct().getName());
        response.setProductImage(item.getProduct().getImageUrl());
        response.setQuantity(item.getQuantity());
        response.setUnitPrice(item.getUnitPrice());
        response.setTotalPrice(item.getUnitPrice().multiply(new BigDecimal(item.getQuantity())));
        return response;
    }

    private CustomerPaymentResponse convertToCustomerPaymentResponse(Payment payment) {
        CustomerPaymentResponse response = new CustomerPaymentResponse();
        response.setId(payment.getId());
        response.setAmount(payment.getAmount());
        response.setPaymentMethod(payment.getPaymentMethod());
        response.setStatus(payment.getStatus());
        response.setPaymentDate(payment.getPaymentDate());
        return response;
    }

    private CustomerAddressResponse convertToCustomerAddressResponse(Address address) {
        CustomerAddressResponse response = new CustomerAddressResponse();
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

    public Order getOrder(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found"));
    }

    public Order updateOrderStatus(Long orderId, OrderStatus status) {
        Order order = getOrder(orderId);
        order.setStatus(status);
        return orderRepository.save(order);
    }

    @Transactional
    public Order createOrderFromRequest(OrderCreationRequest request) {
        // Find or create user
        User user = userRepository.findByEmail(request.getCustomerEmail())
                .orElse(null);

        // Create order
        Order order = new Order();
        order.setUser(user);
        order.setCustomerEmail(request.getCustomerEmail());

        // Create and set shipping address
        if (request.getShippingAddress() != null) {
            Address shippingAddress = createAddressFromRequest(request.getShippingAddress(), user, Address.AddressType.SHIPPING);
            order.setShippingAddress(shippingAddress);
        }

        // Create and set billing address
        if (request.getBillingAddress() != null) {
            Address billingAddress = createAddressFromRequest(request.getBillingAddress(), user, Address.AddressType.BILLING);
            order.setBillingAddress(billingAddress);
        }

        // Process order items and calculate total
        BigDecimal total = BigDecimal.ZERO;
        for (OrderCreationRequest.OrderItemRequest itemRequest : request.getItems()) {
            Product product = productRepository.findById(itemRequest.getProductId())
                    .orElseThrow(() -> new RuntimeException("Product not found: " + itemRequest.getProductId()));

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setProduct(product);
            orderItem.setQuantity(itemRequest.getQuantity());
            orderItem.setUnitPrice(product.getPrice());

            order.getItems().add(orderItem);

            BigDecimal itemTotal = product.getPrice().multiply(new BigDecimal(itemRequest.getQuantity()));
            total = total.add(itemTotal);
        }

        order.setTotalAmount(total);
        order.setStatus(OrderStatus.PENDING);

        // Create payment if provided
        if (request.getPayment() != null) {
            Payment payment = new Payment();
            payment.setOrder(order);
            payment.setAmount(request.getPayment().getAmount());
            
            // Map payment method
            String method = request.getPayment().getMethod().toUpperCase();
            if ("CARD".equals(method)) {
                payment.setPaymentMethod(PaymentMethod.CARD);
            } else if ("UPI".equals(method)) {
                payment.setPaymentMethod(PaymentMethod.UPI);
            } else if ("COD".equals(method)) {
                payment.setPaymentMethod(PaymentMethod.COD);
            } else {
                payment.setPaymentMethod(PaymentMethod.CARD); // default
            }
            
            // Map payment status
            String status = request.getPayment().getStatus().toLowerCase();
            if ("paid".equals(status)) {
                payment.setStatus(PaymentStatus.SUCCESS);
            } else if ("pending".equals(status)) {
                payment.setStatus(PaymentStatus.PENDING);
            } else if ("failed".equals(status)) {
                payment.setStatus(PaymentStatus.FAILED);
            } else {
                payment.setStatus(PaymentStatus.PENDING); // default
            }
            
            order.setPayment(payment);
        }

        return orderRepository.save(order);
    }

    private Address createAddressFromRequest(com.shop.ecommerce.dto.AddressRequest addressRequest, User user, Address.AddressType type) {
        Address address = new Address();
        address.setUser(user);
        address.setType(type);
        address.setFirstName(addressRequest.getFirstName());
        address.setLastName(addressRequest.getLastName());
        address.setStreet(addressRequest.getStreet());
        address.setCity(addressRequest.getCity());
        address.setState(addressRequest.getState());
        address.setZipCode(addressRequest.getZipCode());
        address.setCountry(addressRequest.getCountry());
        address.setPhoneNumber(addressRequest.getPhoneNumber());
        address.setDefault(false); // Order addresses are not default addresses
        return addressRepository.save(address);
    }
}
