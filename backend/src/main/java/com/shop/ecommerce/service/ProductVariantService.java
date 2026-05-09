package com.shop.ecommerce.service;

import com.shop.ecommerce.entity.Color;
import com.shop.ecommerce.entity.Product;
import com.shop.ecommerce.entity.ProductVariant;
import com.shop.ecommerce.enums.Size;
import com.shop.ecommerce.repository.ColorRepository;
import com.shop.ecommerce.repository.ProductRepository;
import com.shop.ecommerce.repository.ProductVariantRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProductVariantService {

    private final ProductVariantRepository variantRepository;
    private final ProductRepository productRepository;
    private final ColorRepository colorRepository;

    public ProductVariantService(ProductVariantRepository variantRepository,
                                  ProductRepository productRepository,
                                  ColorRepository colorRepository) {
        this.variantRepository = variantRepository;
        this.productRepository = productRepository;
        this.colorRepository = colorRepository;
    }

    public ProductVariant addVariant(Long productId, Long colorId, Size size, Integer stockQuantity) {
        variantRepository.findByProductIdAndColorIdAndSize(productId, colorId, size)
                .ifPresent(v -> { throw new RuntimeException("Variant already exists for this product/colour/size combination"); });

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found: " + productId));
        Color color = colorRepository.findById(colorId)
                .orElseThrow(() -> new RuntimeException("Color not found: " + colorId));

        ProductVariant variant = new ProductVariant(product, color, size, stockQuantity);
        return variantRepository.save(variant);
    }

    public ProductVariant updateVariant(Long variantId, Long colorId, Size size, Integer stockQuantity) {
        ProductVariant variant = getVariant(variantId);
        Color color = colorRepository.findById(colorId)
                .orElseThrow(() -> new RuntimeException("Color not found: " + colorId));
        variant.setColor(color);
        variant.setSize(size);
        variant.setStockQuantity(stockQuantity);
        return variantRepository.save(variant);
    }

    public ProductVariant updateVariantStock(Long variantId, Integer stockQuantity) {
        ProductVariant variant = getVariant(variantId);
        variant.setStockQuantity(stockQuantity);
        return variantRepository.save(variant);
    }

    public void removeVariant(Long variantId) {
        ProductVariant variant = getVariant(variantId);
        variantRepository.delete(variant);
    }

    public List<ProductVariant> getVariantsForProduct(Long productId) {
        return variantRepository.findByProductId(productId);
    }

    public ProductVariant getVariant(Long variantId) {
        return variantRepository.findById(variantId)
                .orElseThrow(() -> new RuntimeException("Variant not found: " + variantId));
    }
}
