package com.shop.ecommerce.service;

import com.shop.ecommerce.entity.Color;
import com.shop.ecommerce.repository.ColorRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Optional;

@Service
public class ColorService {

    private final ColorRepository colorRepository;
    private final String uploadDir = "uploads/"; // Local upload directory

    public ColorService(ColorRepository colorRepository) {
        this.colorRepository = colorRepository;
        // Ensure upload directory exists on startup
        File dir = new File(uploadDir);
        if (!dir.exists()) {
            dir.mkdirs();
        }
    }

    public Color saveColor(Color color) {
        return colorRepository.save(color);
    }

    public List<Color> getAllColors() {
        return colorRepository.findAll();
    }

    public List<Color> getActiveColors() {
        return colorRepository.findByActiveTrue();
    }

    public Color getColor(Long id) {
        return colorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Color not found"));
    }

    public Color updateColor(Long id, Color update) {
        Color existing = getColor(id);
        existing.setName(update.getName());
        existing.setColorCode(update.getColorCode());
        existing.setImageUrl(update.getImageUrl());
        existing.setActive(update.isActive());
        return colorRepository.save(existing);
    }

    public void deleteColor(Long id) {
        Color existing = getColor(id);
        
        // Delete image file if it exists
        if (existing.getImageUrl() != null && existing.getImageUrl().startsWith("/uploads/")) {
            String filename = existing.getImageUrl().substring("/uploads/".length());
            File file = new File(uploadDir + filename);
            if (file.exists()) {
                file.delete();
            }
        }
        
        try {
            colorRepository.delete(existing);
        } catch (Exception e) {
            // If deletion fails due to foreign key constraints, provide a helpful error message
            throw new RuntimeException("Cannot delete color '" + existing.getName() + "' because it is associated with one or more products. Please remove the color from all products first.");
        }
    }

    public Color uploadColorImage(Long colorId, MultipartFile file) throws IOException {
        Color color = getColor(colorId);
    
        if (file.isEmpty()) throw new IllegalArgumentException("File is empty");
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new IllegalArgumentException("File must be an image");
        }
        if (file.getSize() > 10 * 1024 * 1024) {
            throw new IllegalArgumentException("File size must be less than 10MB");
        }

        // Delete existing image if it exists
        if (color.getImageUrl() != null && color.getImageUrl().startsWith("/uploads/")) {
            String existingFilename = color.getImageUrl().substring("/uploads/".length());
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
    
        color.setImageUrl("/uploads/" + filename);
        return colorRepository.save(color);
    }

    public void deleteColorImage(Long colorId) {
        Color color = getColor(colorId);

        // Delete file from filesystem
        String imageUrl = color.getImageUrl();
        if (imageUrl != null && imageUrl.startsWith("/uploads/")) {
            String filename = imageUrl.substring("/uploads/".length());
            File file = new File(uploadDir + filename);
            if (file.exists()) {
                file.delete();
            }
        }

        // Remove from database
        color.setImageUrl(null);
        colorRepository.save(color);
    }

    public boolean colorNameExists(String name) {
        return colorRepository.existsByName(name);
    }

    public Optional<Color> findByName(String name) {
        return colorRepository.findByName(name);
    }
}
