package com.shop.ecommerce.repository;

import com.shop.ecommerce.entity.Color;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ColorRepository extends JpaRepository<Color, Long> {
    
    List<Color> findByActiveTrue();
    
    Optional<Color> findByName(String name);
    
    boolean existsByName(String name);
    
    @Query(value = "SELECT COUNT(*) FROM product_colors WHERE color_id = :colorId", nativeQuery = true)
    long countProductsByColorId(@Param("colorId") Long colorId);
}
