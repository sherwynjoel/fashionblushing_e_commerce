package com.shop.ecommerce.config;

import com.shop.ecommerce.entity.Category;
import com.shop.ecommerce.repository.CategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private CategoryRepository categoryRepository;

    @Override
    public void run(String... args) throws Exception {
        if (categoryRepository.count() == 0) {
            List<Category> categories = List.of(
                new Category("Full Length Leggings", "Full length comfort leggings"),
                new Category("Jeggings", "Denim-look jeggings"),
                new Category("Kids Wear", "Clothing for children"),
                new Category("Palazzo", "Flowy palazzo pants"),
                new Category("Pyjama Set", "Comfortable pyjama sets"),
                new Category("Shimmer Leggings", "Shimmer finish leggings"),
                new Category("Shimmer Leggings with Shawl", "Shimmer leggings paired with matching shawl"),
                new Category("Shimmer Shawl", "Shimmer shawls")
            );
            categoryRepository.saveAll(categories);
            System.out.println("Fashion-Blush categories initialized.");
        }
    }
}
