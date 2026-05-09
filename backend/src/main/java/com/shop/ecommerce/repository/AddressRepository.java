package com.shop.ecommerce.repository;

import com.shop.ecommerce.entity.Address;
import com.shop.ecommerce.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AddressRepository extends JpaRepository<Address, Long> {
    List<Address> findByUser(User user);
    List<Address> findByUserAndType(User user, Address.AddressType type);
    Optional<Address> findByUserAndTypeAndIsDefaultTrue(User user, Address.AddressType type);
    void deleteByUserAndId(User user, Long id);
}
