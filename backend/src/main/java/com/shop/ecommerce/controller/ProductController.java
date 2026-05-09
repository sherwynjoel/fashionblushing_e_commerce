package com.shop.ecommerce.controller;

import com.shop.ecommerce.entity.Product;
import com.shop.ecommerce.service.ProductService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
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

    @PostMapping("/addPostmanProducts")
    public ResponseEntity<List<Product>> addPostmanProducts(@RequestBody List<Product> products) {
        List<Product> savedProducts = new ArrayList<>();
        for (Product product : products) {
            savedProducts.add(productService.saveProduct(product));
        }
        return ResponseEntity.ok(savedProducts);
    }

    @GetMapping
    public ResponseEntity<List<Product>> getProducts() {
        return ResponseEntity.ok(productService.listAllProducts());
    }

    @GetMapping("/newest")
    public ResponseEntity<List<Product>> getNewestProducts(@RequestParam(defaultValue = "10") int limit) {
        return ResponseEntity.ok(productService.getNewestProducts(limit));
    }

    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    @GetMapping("/{id}")
    public ResponseEntity<Product> getProduct(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getProduct(id));
    }

    @PostMapping("/{productId}/image")
    // @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Product> uploadProductImage(
            @PathVariable Long productId,
            @RequestParam("file") MultipartFile file) throws IOException {
        return ResponseEntity.ok(productService.uploadProductImage(productId, file));
    }

    @DeleteMapping("/{productId}/image")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteProductImage(
            @PathVariable Long productId) {
        productService.deleteProductImage(productId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{productId}/images")
    // @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Product> uploadMultipleProductImages(
            @PathVariable Long productId,
            @RequestParam("files") List<MultipartFile> files) throws IOException {
        return ResponseEntity.ok(productService.uploadMultipleProductImages(productId, files));
    }

    @DeleteMapping("/{productId}/images/{imageUrl}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Product> removeProductImage(
            @PathVariable Long productId,
            @PathVariable String imageUrl) {
        return ResponseEntity.ok(productService.removeProductImage(productId, imageUrl));
    }

    @DeleteMapping("/{productId}/images")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteAllProductImages(
            @PathVariable Long productId) {
        productService.deleteAllProductImages(productId);
        return ResponseEntity.noContent().build();
    }

    // Color management is now handled via /api/variants endpoints (ProductVariantService)
}