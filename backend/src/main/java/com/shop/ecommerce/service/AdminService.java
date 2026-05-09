package com.shop.ecommerce.service;

import com.shop.ecommerce.entity.User;
import com.shop.ecommerce.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Set;

@Service
public class AdminService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public List<User> getAllCustomers() {
        return userRepository.findAll().stream()
                .filter(user -> user.getRoles().contains("CUSTOMER"))
                .toList();
    }

    public User getCustomerById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Customer not found with id: " + id));
    }

    public User createCustomer(User customer) {
        // Ensure the user has CUSTOMER role
        customer.setRoles(Set.of("CUSTOMER"));
        
        // Encode password if provided
        if (customer.getPasswordHash() != null && !customer.getPasswordHash().isEmpty()) {
            customer.setPasswordHash(passwordEncoder.encode(customer.getPasswordHash()));
        }
        
        // Set enabled to true by default
        customer.setEnabled(true);
        
        return userRepository.save(customer);
    }

    public User updateCustomer(Long id, User customerUpdate) {
        User existingCustomer = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Customer not found with id: " + id));

        // Update fields if provided
        if (customerUpdate.getFirstName() != null) {
            existingCustomer.setFirstName(customerUpdate.getFirstName());
        }
        if (customerUpdate.getLastName() != null) {
            existingCustomer.setLastName(customerUpdate.getLastName());
        }
        if (customerUpdate.getEmail() != null) {
            existingCustomer.setEmail(customerUpdate.getEmail());
        }
        if (customerUpdate.getPhoneNumber() != null) {
            existingCustomer.setPhoneNumber(customerUpdate.getPhoneNumber());
        }
        if (customerUpdate.getPasswordHash() != null && !customerUpdate.getPasswordHash().isEmpty()) {
            existingCustomer.setPasswordHash(passwordEncoder.encode(customerUpdate.getPasswordHash()));
        }

        return userRepository.save(existingCustomer);
    }

    public void deleteCustomer(Long id) {
        User customer = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Customer not found with id: " + id));
        
        // Only allow deletion of customers, not admins
        if (!customer.getRoles().contains("CUSTOMER")) {
            throw new RuntimeException("Cannot delete non-customer user");
        }
        
        userRepository.delete(customer);
    }

    public User updateCustomerStatus(Long id, boolean enabled) {
        User customer = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Customer not found with id: " + id));
        
        customer.setEnabled(enabled);
        return userRepository.save(customer);
    }
}
