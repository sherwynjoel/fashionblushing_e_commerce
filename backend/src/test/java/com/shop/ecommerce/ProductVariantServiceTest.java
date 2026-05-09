package com.shop.ecommerce;

import com.shop.ecommerce.entity.Color;
import com.shop.ecommerce.entity.Product;
import com.shop.ecommerce.entity.ProductVariant;
import com.shop.ecommerce.enums.Size;
import com.shop.ecommerce.repository.ColorRepository;
import com.shop.ecommerce.repository.ProductRepository;
import com.shop.ecommerce.repository.ProductVariantRepository;
import com.shop.ecommerce.service.ProductVariantService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
@ActiveProfiles("test")
@Import(ProductVariantService.class)
class ProductVariantServiceTest {

    @Autowired ProductVariantService variantService;
    @Autowired ProductVariantRepository variantRepository;
    @Autowired ProductRepository productRepository;
    @Autowired ColorRepository colorRepository;

    Product product;
    Color color;

    @BeforeEach
    void setUp() {
        product = new Product();
        product.setName("Test Leggings");
        product.setPrice(BigDecimal.valueOf(499));
        product = productRepository.save(product);

        color = new Color("Black", "#000000", null);
        color = colorRepository.save(color);
    }

    @Test
    void addVariant_savesVariantWithCorrectFields() {
        ProductVariant variant = variantService.addVariant(product.getId(), color.getId(), Size.M, 10);

        assertNotNull(variant.getId());
        assertEquals(Size.M, variant.getSize());
        assertEquals(color.getId(), variant.getColor().getId());
        assertEquals(10, variant.getStockQuantity());
    }

    @Test
    void addVariant_duplicateSizeColor_throwsException() {
        variantService.addVariant(product.getId(), color.getId(), Size.M, 10);

        assertThrows(RuntimeException.class,
            () -> variantService.addVariant(product.getId(), color.getId(), Size.M, 5));
    }

    @Test
    void updateVariantStock_updatesCorrectly() {
        ProductVariant variant = variantService.addVariant(product.getId(), color.getId(), Size.S, 10);
        ProductVariant updated = variantService.updateVariantStock(variant.getId(), 25);

        assertEquals(25, updated.getStockQuantity());
    }

    @Test
    void removeVariant_deletesFromDatabase() {
        ProductVariant variant = variantService.addVariant(product.getId(), color.getId(), Size.L, 5);
        variantService.removeVariant(variant.getId());

        assertTrue(variantRepository.findById(variant.getId()).isEmpty());
    }

    @Test
    void getVariantsForProduct_returnsAllVariants() {
        Color color2 = colorRepository.save(new Color("Red", "#FF0000", null));
        variantService.addVariant(product.getId(), color.getId(), Size.M, 10);
        variantService.addVariant(product.getId(), color2.getId(), Size.L, 5);

        List<ProductVariant> variants = variantService.getVariantsForProduct(product.getId());
        assertEquals(2, variants.size());
    }
}
