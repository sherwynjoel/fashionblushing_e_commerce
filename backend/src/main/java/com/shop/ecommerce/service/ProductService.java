package com.shop.ecommerce.service;

import com.shop.ecommerce.entity.Product;
import com.shop.ecommerce.entity.ProductImage;
import com.shop.ecommerce.repository.ProductRepository;
import com.shop.ecommerce.repository.ProductImageRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final ProductImageRepository productImageRepository;
    private final String uploadDir = "uploads/"; // Local upload directory

    public ProductService(ProductRepository productRepository, ProductImageRepository productImageRepository) {
        this.productRepository = productRepository;
        this.productImageRepository = productImageRepository;
        // Ensure upload directory exists on startup
        File dir = new File(uploadDir);
        if (!dir.exists()) {
            dir.mkdirs();
        }
    }

    public Product saveProduct(Product product) {
        return productRepository.save(product);
    }

    public List<Product> listAllProducts() {
        return productRepository.findAll();
    }

    public List<Product> getNewestProducts(int limit) {
        List<Product> allNewest = productRepository.findNewestProducts();
        return allNewest.stream()
                .limit(limit)
                .collect(java.util.stream.Collectors.toList());
    }

    public Product getProduct(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));
    }

    public Product updateProduct(Long id, Product update) {
        Product existing = getProduct(id);
        existing.setName(update.getName());
        existing.setDescription(update.getDescription());
        existing.setCategory(update.getCategory());
        existing.setPrice(update.getPrice());
        existing.setLimitedEdition(update.getLimitedEdition());
        existing.setImageUrl(update.getImageUrl());
        // Note: imageUrls are now managed through ProductImage entities
        return productRepository.save(existing);
    }

    public void deleteProduct(Long id) {
        Product existing = getProduct(id);
        productRepository.delete(existing);
    }

    public Product uploadProductImage(Long productId, MultipartFile file) throws IOException {
        Product product = getProduct(productId);
    
        if (file.isEmpty()) throw new IllegalArgumentException("File is empty");
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new IllegalArgumentException("File must be an image");
        }
        if (file.getSize() > 10 * 1024 * 1024) {
            throw new IllegalArgumentException("File size must be less than 10MB");
        }

        // Delete existing image if it exists
        if (product.getImageUrl() != null && product.getImageUrl().startsWith("/uploads/")) {
            String existingFilename = product.getImageUrl().substring("/uploads/".length());
            File existingFile = new File(uploadDir + existingFilename);
            if (existingFile.exists()) {
                existingFile.delete();
            }
        }
    
        String originalFilename = file.getOriginalFilename();
        String extension = (originalFilename != null && originalFilename.contains("."))
                ? originalFilename.substring(originalFilename.lastIndexOf("."))
                : ".jpg";
        String filename = java.util.UUID.randomUUID() + extension;
        Path path = Paths.get(uploadDir, filename);
        Files.write(path, file.getBytes());
    
        product.setImageUrl("/uploads/" + filename);
        return productRepository.save(product);
    }

    public void deleteProductImage(Long productId) {
        Product product = getProduct(productId);

        // Delete file from filesystem
        String imageUrl = product.getImageUrl();
        if (imageUrl != null && imageUrl.startsWith("/uploads/")) {
            String filename = imageUrl.substring("/uploads/".length());
            File file = new File(uploadDir + filename);
            if (file.exists()) {
                file.delete();
            }
        }

        // Remove from database
        product.setImageUrl(null);
        productRepository.save(product);
    }

    public Product uploadMultipleProductImages(Long productId, List<MultipartFile> files) throws IOException {
        Product product = getProduct(productId);
        
        if (files == null || files.isEmpty()) {
            throw new IllegalArgumentException("No files provided");
        }

        List<String> uploadedImageUrls = new ArrayList<>();
        
        for (MultipartFile file : files) {
            if (file.isEmpty()) continue;
            
            String contentType = file.getContentType();
            if (contentType == null || !contentType.startsWith("image/")) {
                throw new IllegalArgumentException("All files must be images");
            }
            if (file.getSize() > 10 * 1024 * 1024) {
                throw new IllegalArgumentException("File size must be less than 10MB");
            }

            String originalFilename = file.getOriginalFilename();
            String extension = (originalFilename != null && originalFilename.contains("."))
                    ? originalFilename.substring(originalFilename.lastIndexOf("."))
                    : ".jpg";
            String filename = java.util.UUID.randomUUID() + extension;
            Path path = Paths.get(uploadDir, filename);
            Files.write(path, file.getBytes());
            
            uploadedImageUrls.add("/uploads/" + filename);
        }
        
        // Add new images to existing ones using the new ProductImage entity
        List<ProductImage> existingImages = product.getProductImages();
        if (existingImages == null) {
            existingImages = new ArrayList<>();
        }
        
        System.out.println("Existing images before upload: " + existingImages.size());
        System.out.println("New images to upload: " + uploadedImageUrls);
        
        // Create ProductImage entities for new uploads
        int nextOrder = existingImages.size();
        for (String imageUrl : uploadedImageUrls) {
            ProductImage productImage = new ProductImage(product, imageUrl);
            productImage.setDisplayOrder(nextOrder++);
            existingImages.add(productImage);
        }
        
        System.out.println("Updated images list size: " + existingImages.size());
        
        // Save the product (cascade will handle the ProductImage entities)
        Product savedProduct = productRepository.save(product);
        
        // Refresh the entity to ensure we get the latest data
        productRepository.flush();
        Product refreshedProduct = productRepository.findById(productId).orElse(savedProduct);
        
        System.out.println("Final saved product images: " + refreshedProduct.getImageUrls());
        
        return refreshedProduct;
    }

    public Product removeProductImage(Long productId, String imageUrl) {
        Product product = getProduct(productId);
        
        // Delete file from filesystem
        if (imageUrl != null && imageUrl.startsWith("/uploads/")) {
            String filename = imageUrl.substring("/uploads/".length());
            File file = new File(uploadDir + filename);
            if (file.exists()) {
                file.delete();
            }
        }
        
        // Remove from database using the repository
        productImageRepository.deleteByProductIdAndImageUrl(productId, imageUrl);
        
        // Refresh the product to get updated image list
        productRepository.flush();
        return productRepository.findById(productId).orElse(product);
    }

    public void deleteAllProductImages(Long productId) {
        Product product = getProduct(productId);
        
        // Delete all image files from filesystem
        List<String> imageUrls = product.getImageUrls();
        if (imageUrls != null) {
            for (String imageUrl : imageUrls) {
                if (imageUrl != null && imageUrl.startsWith("/uploads/")) {
                    String filename = imageUrl.substring("/uploads/".length());
                    File file = new File(uploadDir + filename);
                    if (file.exists()) {
                        file.delete();
                    }
                }
            }
        }
        
        // Clear from database using the repository
        productImageRepository.deleteByProductId(productId);
        productRepository.flush();
    }

    // Color management is now handled via ProductVariantService
}