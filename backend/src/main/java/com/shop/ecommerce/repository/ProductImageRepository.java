package com.shop.ecommerce.repository;

import com.shop.ecommerce.entity.ProductImage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductImageRepository extends JpaRepository<ProductImage, Long> {
    
    List<ProductImage> findByProductIdOrderByDisplayOrderAsc(Long productId);
    
    void deleteByProductId(Long productId);
    
    void deleteByProductIdAndImageUrl(Long productId, String imageUrl);
}
