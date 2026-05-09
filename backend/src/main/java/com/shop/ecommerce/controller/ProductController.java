package com.shop.ecommerce.controller;

import com.shop.ecommerce.dto.ProductVariantRequest;
import com.shop.ecommerce.entity.Product;
import com.shop.ecommerce.entity.ProductVariant;
import com.shop.ecommerce.service.ProductService;
import com.shop.ecommerce.service.ProductVariantService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;
    private final ProductVariantService variantService;

    public ProductController(ProductService productService, ProductVariantService variantService) {
        this.productService = productService;
        this.variantService = variantService;
    }

    @GetMapping
    public ResponseEntity<List<Product>> getProducts() {
        return ResponseEntity.ok(productService.listAllProducts());
    }

    @GetMapping("/newest")
    public ResponseEntity<List<Product>> getNewestProducts(@RequestParam(defaultValue = "10") int limit) {
        return ResponseEntity.ok(productService.getNewestProducts(limit));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Product> getProduct(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getProduct(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Product> createProduct(@RequestBody Product product) {
        return ResponseEntity.ok(productService.saveProduct(product));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Product> updateProduct(@PathVariable Long id, @RequestBody Product product) {
        return ResponseEntity.ok(productService.updateProduct(id, product));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }

    // Image endpoints
    @PostMapping("/{productId}/image")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Product> uploadProductImage(@PathVariable Long productId,
                                                       @RequestParam("file") MultipartFile file) throws IOException {
        return ResponseEntity.ok(productService.uploadProductImage(productId, file));
    }

    @DeleteMapping("/{productId}/image")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteProductImage(@PathVariable Long productId) {
        productService.deleteProductImage(productId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{productId}/images")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Product> uploadMultipleProductImages(@PathVariable Long productId,
                                                                @RequestParam("files") List<MultipartFile> files) throws IOException {
        return ResponseEntity.ok(productService.uploadMultipleProductImages(productId, files));
    }

    @DeleteMapping("/{productId}/images/{imageUrl}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Product> removeProductImage(@PathVariable Long productId,
                                                       @PathVariable String imageUrl) {
        return ResponseEntity.ok(productService.removeProductImage(productId, imageUrl));
    }

    @DeleteMapping("/{productId}/images")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteAllProductImages(@PathVariable Long productId) {
        productService.deleteAllProductImages(productId);
        return ResponseEntity.noContent().build();
    }

    // Variant endpoints
    @GetMapping("/{productId}/variants")
    public ResponseEntity<List<ProductVariant>> getVariants(@PathVariable Long productId) {
        return ResponseEntity.ok(variantService.getVariantsForProduct(productId));
    }

    @PostMapping("/{productId}/variants")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ProductVariant> addVariant(@PathVariable Long productId,
                                                      @Valid @RequestBody ProductVariantRequest request) {
        return ResponseEntity.ok(variantService.addVariant(
                productId, request.getColorId(), request.getSize(), request.getStockQuantity()));
    }

    @PutMapping("/{productId}/variants/{variantId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ProductVariant> updateVariant(@PathVariable Long productId,
                                                         @PathVariable Long variantId,
                                                         @Valid @RequestBody ProductVariantRequest request) {
        return ResponseEntity.ok(variantService.updateVariant(
                variantId, request.getColorId(), request.getSize(), request.getStockQuantity()));
    }

    @PatchMapping("/{productId}/variants/{variantId}/stock")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ProductVariant> updateVariantStock(@PathVariable Long productId,
                                                              @PathVariable Long variantId,
                                                              @RequestParam Integer stockQuantity) {
        return ResponseEntity.ok(variantService.updateVariantStock(variantId, stockQuantity));
    }

    @DeleteMapping("/{productId}/variants/{variantId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> removeVariant(@PathVariable Long productId,
                                               @PathVariable Long variantId) {
        variantService.removeVariant(variantId);
        return ResponseEntity.noContent().build();
    }
}
