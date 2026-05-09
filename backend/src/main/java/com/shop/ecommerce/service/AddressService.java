package com.shop.ecommerce.service;

import com.shop.ecommerce.dto.AddressRequest;
import com.shop.ecommerce.entity.Address;
import com.shop.ecommerce.entity.User;
import com.shop.ecommerce.repository.AddressRepository;
import com.shop.ecommerce.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class AddressService {
    private final AddressRepository addressRepository;
    private final UserRepository userRepository;

    public AddressService(AddressRepository addressRepository, UserRepository userRepository) {
        this.addressRepository = addressRepository;
        this.userRepository = userRepository;
    }

    public List<Address> getUserAddresses(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return addressRepository.findByUser(user);
    }

    public Address createAddress(String email, AddressRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Address address = new Address();
        address.setUser(user);
        address.setType(Address.AddressType.valueOf(request.getType().toUpperCase()));
        address.setFirstName(request.getFirstName());
        address.setLastName(request.getLastName());
        address.setStreet(request.getStreet());
        address.setCity(request.getCity());
        address.setState(request.getState());
        address.setZipCode(request.getZipCode());
        address.setCountry(request.getCountry());
        address.setPhoneNumber(request.getPhoneNumber());
        address.setDefault(request.isDefault());

        // If this is set as default, unset other default addresses of the same type
        if (request.isDefault()) {
            unsetDefaultAddresses(user, address.getType());
        }

        return addressRepository.save(address);
    }

    public Address updateAddress(String email, Long addressId, AddressRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Address address = addressRepository.findById(addressId)
                .orElseThrow(() -> new RuntimeException("Address not found"));

        // Verify the address belongs to the user
        if (!address.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Address not found");
        }

        // Update address fields
        address.setType(Address.AddressType.valueOf(request.getType().toUpperCase()));
        address.setFirstName(request.getFirstName());
        address.setLastName(request.getLastName());
        address.setStreet(request.getStreet());
        address.setCity(request.getCity());
        address.setState(request.getState());
        address.setZipCode(request.getZipCode());
        address.setCountry(request.getCountry());
        address.setPhoneNumber(request.getPhoneNumber());
        address.setDefault(request.isDefault());

        // If this is set as default, unset other default addresses of the same type
        if (request.isDefault()) {
            unsetDefaultAddresses(user, address.getType());
        }

        return addressRepository.save(address);
    }

    public void deleteAddress(String email, Long addressId) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Address address = addressRepository.findById(addressId)
                .orElseThrow(() -> new RuntimeException("Address not found"));

        // Verify the address belongs to the user
        if (!address.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Address not found");
        }

        addressRepository.delete(address);
    }

    private void unsetDefaultAddresses(User user, Address.AddressType type) {
        Optional<Address> existingDefault = addressRepository.findByUserAndTypeAndIsDefaultTrue(user, type);
        if (existingDefault.isPresent()) {
            Address defaultAddress = existingDefault.get();
            defaultAddress.setDefault(false);
            addressRepository.save(defaultAddress);
        }
    }
}
