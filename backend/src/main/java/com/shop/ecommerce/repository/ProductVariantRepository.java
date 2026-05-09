package com.shop.ecommerce.repository;

import com.shop.ecommerce.entity.ProductVariant;
import com.shop.ecommerce.enums.Size;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProductVariantRepository extends JpaRepository<ProductVariant, Long> {

    List<ProductVariant> findByProductId(Long productId);

    Optional<ProductVariant> findByProductIdAndColorIdAndSize(Long productId, Long colorId, Size size);

    void deleteByProductId(Long productId);
}
