package com.shop.ecommerce.controller;

import com.shop.ecommerce.entity.Color;
import com.shop.ecommerce.service.ColorService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/colors")
public class ColorController {

    private final ColorService colorService;

    public ColorController(ColorService colorService) {
        this.colorService = colorService;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Color> createColor(@RequestBody Color color) {
        // Check if color name already exists
        if (colorService.colorNameExists(color.getName())) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(colorService.saveColor(color));
    }

    @GetMapping
    public ResponseEntity<List<Color>> getAllColors() {
        return ResponseEntity.ok(colorService.getAllColors());
    }

    @GetMapping("/active")
    public ResponseEntity<List<Color>> getActiveColors() {
        return ResponseEntity.ok(colorService.getActiveColors());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Color> getColor(@PathVariable Long id) {
        return ResponseEntity.ok(colorService.getColor(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Color> updateColor(@PathVariable Long id, @RequestBody Color color) {
        return ResponseEntity.ok(colorService.updateColor(id, color));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteColor(@PathVariable Long id) {
        colorService.deleteColor(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{colorId}/image")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Color> uploadColorImage(
            @PathVariable Long colorId,
            @RequestParam("file") MultipartFile file) throws IOException {
        return ResponseEntity.ok(colorService.uploadColorImage(colorId, file));
    }

    @DeleteMapping("/{colorId}/image")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteColorImage(@PathVariable Long colorId) {
        colorService.deleteColorImage(colorId);
        return ResponseEntity.noContent().build();
    }
}
