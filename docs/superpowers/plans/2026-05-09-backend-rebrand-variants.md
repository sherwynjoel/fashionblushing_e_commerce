# Fashion-Blush Backend — Rebrand + ProductVariant Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebrand the Spring Boot backend from Studio Miradia to Fashion-Blush and introduce a `ProductVariant` entity (size × colour × stock) replacing the flat `stockQuantity` + `colors` many-to-many model.

**Architecture:** Add a `ProductVariant` entity as the atomic stock unit (product + colour + size → stockQuantity). Remove `stockQuantity` from `Product` and the `product_colors` join table. Colours available on a product are now derived from its variants. `OrderItem` gains denormalised `size` and `color` fields to preserve order history.

**Tech Stack:** Spring Boot 3.5.6, Java 21, PostgreSQL, Hibernate (ddl-auto=update), JUnit 5, H2 (test scope)

---

## File Map

| Action | File |
|--------|------|
| Modify | `pom.xml` |
| Modify | `src/main/resources/application.properties` |
| Create | `src/main/resources/application-dev.properties` |
| Create | `src/main/resources/application-prod.properties` |
| Modify | `src/main/java/com/shop/ecommerce/config/WebConfig.java` |
| Modify | `src/main/java/com/shop/ecommerce/service/EmailService.java` |
| Modify | `src/main/java/com/shop/ecommerce/config/DataInitializer.java` |
| Create | `src/main/java/com/shop/ecommerce/enums/Size.java` |
| Create | `src/main/java/com/shop/ecommerce/entity/ProductVariant.java` |
| Create | `src/main/java/com/shop/ecommerce/repository/ProductVariantRepository.java` |
| Modify | `src/main/java/com/shop/ecommerce/entity/Product.java` |
| Modify | `src/main/java/com/shop/ecommerce/entity/Color.java` |
| Modify | `src/main/java/com/shop/ecommerce/entity/OrderItem.java` |
| Create | `src/main/java/com/shop/ecommerce/dto/ProductVariantRequest.java` |
| Create | `src/main/java/com/shop/ecommerce/service/ProductVariantService.java` |
| Modify | `src/main/java/com/shop/ecommerce/service/ProductService.java` |
| Modify | `src/main/java/com/shop/ecommerce/controller/ProductController.java` |
| Create | `src/test/java/com/shop/ecommerce/ProductVariantServiceTest.java` |

---

## Task 1: Rebrand — pom.xml

**Files:**
- Modify: `pom.xml`

- [ ] **Step 1: Update artifactId, name, description**

Replace lines 12–14 in `pom.xml`:
```xml
<groupId>com.shop</groupId>
<artifactId>fashion-blush</artifactId>
<version>0.0.1-SNAPSHOT</version>
<name>fashion-blush</name>
<description>Fashion-Blush E-Commerce Backend</description>
```

- [ ] **Step 2: Add H2 test dependency**

Inside the `<dependencies>` block, after the `spring-boot-starter-test` dependency, add:
```xml
<dependency>
    <groupId>com.h2database</groupId>
    <artifactId>h2</artifactId>
    <scope>test</scope>
</dependency>
```

- [ ] **Step 3: Verify it compiles**

```bash
cd backend && ./mvnw compile -q
```
Expected: `BUILD SUCCESS`

- [ ] **Step 4: Commit**

```bash
git add backend/pom.xml
git commit -m "chore: rebrand artifactId and add H2 test dependency"
```

---

## Task 2: Rebrand — WebConfig CORS

**Files:**
- Modify: `src/main/java/com/shop/ecommerce/config/WebConfig.java`

- [ ] **Step 1: Replace allowed origins**

Replace line 15 in `WebConfig.java`:
```java
.allowedOrigins("https://fashionblushing.in", "https://www.fashionblushing.in", "http://localhost:3000")
```

Full file after edit:
```java
package com.shop.ecommerce.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.lang.NonNull;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(@NonNull CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOrigins("https://fashionblushing.in", "https://www.fashionblushing.in", "http://localhost:3000")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true);
    }

    @Override
    public void addResourceHandlers(@NonNull ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations("file:uploads/");
    }
}
```

- [ ] **Step 2: Commit**

```bash
git add backend/src/main/java/com/shop/ecommerce/config/WebConfig.java
git commit -m "chore: update CORS origins to fashionblushing.in"
```

---

## Task 3: Rebrand — EmailService

**Files:**
- Modify: `src/main/java/com/shop/ecommerce/service/EmailService.java`

- [ ] **Step 1: Update fallback URL and team name**

Replace the entire file content:
```java
package com.shop.ecommerce.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {
    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);
    private final JavaMailSender mailSender;

    @Value("${app.frontend.url:https://www.fashionblushing.in}")
    private String frontendUrl;

    @Value("${spring.mail.username}")
    private String fromEmail;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendPasswordResetEmail(String email, String token, String firstName) {
        try {
            if (mailSender == null) {
                logger.error("JavaMailSender is not configured. Cannot send password reset email to: {}", email);
                return;
            }
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(email);
            message.setSubject("Password Reset Request");
            message.setText(buildPasswordResetEmailBody(firstName, token));
            mailSender.send(message);
            logger.info("Password reset email sent successfully to: {}", email);
        } catch (Exception e) {
            logger.error("Failed to send password reset email to: {}", email, e);
            throw new RuntimeException("Failed to send password reset email", e);
        }
    }

    public void sendPasswordResetConfirmationEmail(String email, String firstName) {
        try {
            if (mailSender == null) {
                logger.error("JavaMailSender is not configured. Cannot send confirmation email to: {}", email);
                return;
            }
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(email);
            message.setSubject("Password Reset Successful");
            message.setText(buildPasswordResetConfirmationEmailBody(firstName));
            mailSender.send(message);
            logger.info("Password reset confirmation email sent successfully to: {}", email);
        } catch (Exception e) {
            logger.error("Failed to send password reset confirmation email to: {}", email, e);
            throw new RuntimeException("Failed to send password reset confirmation email", e);
        }
    }

    private String buildPasswordResetEmailBody(String firstName, String token) {
        String resetUrl = frontendUrl + "/reset-password?token=" + token;
        return String.format(
            "Dear %s,\n\n" +
            "You have requested to reset your password. Please click on the link below:\n\n" +
            "%s\n\n" +
            "This link will expire in 24 hours.\n\n" +
            "If you did not request a password reset, please ignore this email.\n\n" +
            "Best regards,\n" +
            "Fashion Blush Team",
            firstName != null ? firstName : "Customer",
            resetUrl
        );
    }

    private String buildPasswordResetConfirmationEmailBody(String firstName) {
        return String.format(
            "Dear %s,\n\n" +
            "Your password has been successfully reset.\n\n" +
            "If you did not make this change, please contact us immediately.\n\n" +
            "Best regards,\n" +
            "Fashion Blush Team",
            firstName != null ? firstName : "Customer"
        );
    }
}
```

- [ ] **Step 2: Commit**

```bash
git add backend/src/main/java/com/shop/ecommerce/service/EmailService.java
git commit -m "chore: rebrand email signatures to Fashion Blush Team"
```

---

## Task 4: Profile Split — application.properties

**Files:**
- Modify: `src/main/resources/application.properties`
- Create: `src/main/resources/application-dev.properties`
- Create: `src/main/resources/application-prod.properties`

- [ ] **Step 1: Replace application.properties with common config only**

```properties
spring.application.name=fashion-blush

# JPA configuration
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true

# JWT configuration
spring.security.jwt.private-key=keys/dev/private_key.pem
spring.security.jwt.public-key=keys/dev/public_key.pem
spring.security.jwt.expiration=900000

# Server configuration
server.port=8080

# File upload configuration
spring.servlet.multipart.enabled=true
spring.servlet.multipart.max-file-size=10MB
spring.servlet.multipart.max-request-size=10MB

# Email SMTP (common settings — credentials in profile)
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
spring.mail.properties.mail.smtp.starttls.required=true

# Scheduled tasks
spring.task.scheduling.enabled=true

# Active profile
spring.profiles.active=dev
```

- [ ] **Step 2: Create application-dev.properties**

```properties
# Dev database
spring.datasource.url=jdbc:postgresql://localhost:5432/fashionblush
spring.datasource.username=postgres
spring.datasource.password=postgres

# Dev email
spring.mail.username=djclothings622@gmail.com
spring.mail.password=REPLACE_WITH_GMAIL_APP_PASSWORD

# Dev frontend URL
app.frontend.url=http://localhost:3000

# Dev Razorpay (test keys — replace with client credentials)
razorpay.key.id=TODO_RAZORPAY_KEY_ID
razorpay.key.secret=TODO_RAZORPAY_KEY_SECRET
```

- [ ] **Step 3: Create application-prod.properties**

```properties
# Prod database — read from environment
spring.datasource.url=${DB_URL}
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}

# Prod email — read from environment
spring.mail.username=${MAIL_USERNAME}
spring.mail.password=${MAIL_PASSWORD}

# Prod frontend URL
app.frontend.url=https://www.fashionblushing.in

# Prod Razorpay — read from environment
razorpay.key.id=${RAZORPAY_KEY_ID}
razorpay.key.secret=${RAZORPAY_KEY_SECRET}
```

- [ ] **Step 4: Create the fashionblush database locally**

```bash
psql -U postgres -c "CREATE DATABASE fashionblush;"
```
Expected: `CREATE DATABASE`

- [ ] **Step 5: Verify app starts on dev profile**

```bash
cd backend && ./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```
Expected: `Started EcommerceApplication` on port 8080 with no errors.
Stop with Ctrl+C.

- [ ] **Step 6: Commit**

```bash
git add backend/src/main/resources/
git commit -m "chore: split application.properties into dev/prod profiles"
```

---

## Task 5: DataInitializer — Fashion-Blush Categories

**Files:**
- Modify: `src/main/java/com/shop/ecommerce/config/DataInitializer.java`

- [ ] **Step 1: Replace seeded categories**

```java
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
```

- [ ] **Step 2: Commit**

```bash
git add backend/src/main/java/com/shop/ecommerce/config/DataInitializer.java
git commit -m "chore: seed Fashion-Blush categories in DataInitializer"
```

---

## Task 6: Size Enum

**Files:**
- Create: `src/main/java/com/shop/ecommerce/enums/Size.java`

- [ ] **Step 1: Create the enum**

```java
package com.shop.ecommerce.enums;

public enum Size {
    XS, S, M, L, XL, XXL
}
```

- [ ] **Step 2: Verify it compiles**

```bash
cd backend && ./mvnw compile -q
```
Expected: `BUILD SUCCESS`

- [ ] **Step 3: Commit**

```bash
git add backend/src/main/java/com/shop/ecommerce/enums/Size.java
git commit -m "feat: add Size enum (XS-XXL)"
```

---

## Task 7: ProductVariant Entity

**Files:**
- Create: `src/main/java/com/shop/ecommerce/entity/ProductVariant.java`

- [ ] **Step 1: Create the entity**

```java
package com.shop.ecommerce.entity;

import com.shop.ecommerce.enums.Size;
import jakarta.persistence.*;

@Entity
@Table(
    name = "product_variants",
    uniqueConstraints = @UniqueConstraint(columnNames = {"product_id", "color_id", "size"})
)
public class ProductVariant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "color_id", nullable = false)
    private Color color;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Size size;

    @Column(nullable = false)
    private Integer stockQuantity = 0;

    public ProductVariant() {}

    public ProductVariant(Product product, Color color, Size size, Integer stockQuantity) {
        this.product = product;
        this.color = color;
        this.size = size;
        this.stockQuantity = stockQuantity;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }

    public Color getColor() { return color; }
    public void setColor(Color color) { this.color = color; }

    public Size getSize() { return size; }
    public void setSize(Size size) { this.size = size; }

    public Integer getStockQuantity() { return stockQuantity; }
    public void setStockQuantity(Integer stockQuantity) { this.stockQuantity = stockQuantity; }
}
```

- [ ] **Step 2: Verify it compiles**

```bash
cd backend && ./mvnw compile -q
```
Expected: `BUILD SUCCESS`

- [ ] **Step 3: Commit**

```bash
git add backend/src/main/java/com/shop/ecommerce/entity/ProductVariant.java
git commit -m "feat: add ProductVariant entity (product × colour × size)"
```

---

## Task 8: ProductVariantRepository

**Files:**
- Create: `src/main/java/com/shop/ecommerce/repository/ProductVariantRepository.java`

- [ ] **Step 1: Create the repository**

```java
package com.shop.ecommerce.repository;

import com.shop.ecommerce.entity.ProductVariant;
import com.shop.ecommerce.enums.Size;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProductVariantRepository extends JpaRepository<ProductVariant, Long> {

    List<ProductVariant> findByProductId(Long productId);

    Optional<ProductVariant> findByProductIdAndColorIdAndSize(Long productId, Long colorId, Size size);

    void deleteByProductId(Long productId);
}
```

- [ ] **Step 2: Commit**

```bash
git add backend/src/main/java/com/shop/ecommerce/repository/ProductVariantRepository.java
git commit -m "feat: add ProductVariantRepository"
```

---

## Task 9: Update Product Entity

**Files:**
- Modify: `src/main/java/com/shop/ecommerce/entity/Product.java`
- Modify: `src/main/java/com/shop/ecommerce/entity/Color.java`

- [ ] **Step 1: Replace Product.java**

Remove `stockQuantity`, remove `colors` ManyToMany, add `variants` OneToMany:

```java
package com.shop.ecommerce.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Entity
@Table(name = "products")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    private String category;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    private Category categoryEntity;

    @Column(nullable = false)
    private BigDecimal price;

    private Boolean limitedEdition = false;

    private String imageUrl;

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, fetch = FetchType.EAGER, orphanRemoval = true)
    @OrderBy("displayOrder ASC")
    private List<ProductImage> productImages = new ArrayList<>();

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, fetch = FetchType.LAZY, orphanRemoval = true)
    private List<ProductVariant> variants = new ArrayList<>();

    private Instant createdAt;
    private Instant updatedAt;

    @PrePersist
    public void prePersist() {
        createdAt = Instant.now();
        updatedAt = createdAt;
    }

    @PreUpdate
    public void preUpdate() {
        updatedAt = Instant.now();
    }

    public List<Color> getAvailableColors() {
        return variants.stream()
                .map(ProductVariant::getColor)
                .distinct()
                .collect(Collectors.toList());
    }

    public int getTotalStock() {
        return variants.stream()
                .mapToInt(ProductVariant::getStockQuantity)
                .sum();
    }

    // Getters and setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public Category getCategoryEntity() { return categoryEntity; }
    public void setCategoryEntity(Category categoryEntity) { this.categoryEntity = categoryEntity; }

    public Boolean getLimitedEdition() { return limitedEdition; }
    public void setLimitedEdition(Boolean limitedEdition) { this.limitedEdition = limitedEdition; }

    public List<ProductImage> getProductImages() { return productImages; }
    public void setProductImages(List<ProductImage> productImages) { this.productImages = productImages; }

    public List<String> getImageUrls() {
        return productImages.stream()
                .map(ProductImage::getImageUrl)
                .collect(Collectors.toList());
    }

    public List<ProductVariant> getVariants() { return variants; }
    public void setVariants(List<ProductVariant> variants) { this.variants = variants; }

    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
```

- [ ] **Step 2: Remove the back-reference from Color.java**

Remove the `products` ManyToMany field and its getter/setter from `Color.java`. The final `Color.java`:

```java
package com.shop.ecommerce.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "colors")
public class Color {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(name = "color_code")
    private String colorCode;

    @Column(name = "image_url")
    private String imageUrl;

    private boolean active = true;

    private Instant createdAt;
    private Instant updatedAt;

    @PrePersist
    public void prePersist() {
        createdAt = Instant.now();
        updatedAt = createdAt;
    }

    @PreUpdate
    public void preUpdate() {
        updatedAt = Instant.now();
    }

    public Color() {}

    public Color(String name, String colorCode, String imageUrl) {
        this.name = name;
        this.colorCode = colorCode;
        this.imageUrl = imageUrl;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getColorCode() { return colorCode; }
    public void setColorCode(String colorCode) { this.colorCode = colorCode; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
```

- [ ] **Step 3: Verify it compiles**

```bash
cd backend && ./mvnw compile -q
```
Expected: `BUILD SUCCESS`

- [ ] **Step 4: Commit**

```bash
git add backend/src/main/java/com/shop/ecommerce/entity/Product.java \
        backend/src/main/java/com/shop/ecommerce/entity/Color.java
git commit -m "feat: replace Product.stockQuantity+colors with variants OneToMany"
```

---

## Task 10: Update OrderItem Entity

**Files:**
- Modify: `src/main/java/com/shop/ecommerce/entity/OrderItem.java`

- [ ] **Step 1: Add size, color, variantId fields**

```java
package com.shop.ecommerce.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

import com.fasterxml.jackson.annotation.JsonBackReference;

@Entity
@Table(name = "order_items")
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JsonBackReference
    private Order order;

    @ManyToOne
    private Product product;

    private Integer quantity;

    private BigDecimal unitPrice;

    // Denormalised at order time — preserved even if variant is later deleted
    private String size;
    private String color;
    private Long variantId;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Order getOrder() { return order; }
    public void setOrder(Order order) { this.order = order; }

    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }

    public BigDecimal getUnitPrice() { return unitPrice; }
    public void setUnitPrice(BigDecimal unitPrice) { this.unitPrice = unitPrice; }

    public String getSize() { return size; }
    public void setSize(String size) { this.size = size; }

    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }

    public Long getVariantId() { return variantId; }
    public void setVariantId(Long variantId) { this.variantId = variantId; }
}
```

- [ ] **Step 2: Verify it compiles**

```bash
cd backend && ./mvnw compile -q
```
Expected: `BUILD SUCCESS`

- [ ] **Step 3: Commit**

```bash
git add backend/src/main/java/com/shop/ecommerce/entity/OrderItem.java
git commit -m "feat: add size, color, variantId to OrderItem for order history"
```

---

## Task 11: ProductVariantRequest DTO

**Files:**
- Create: `src/main/java/com/shop/ecommerce/dto/ProductVariantRequest.java`

- [ ] **Step 1: Create the DTO**

```java
package com.shop.ecommerce.dto;

import com.shop.ecommerce.enums.Size;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public class ProductVariantRequest {

    @NotNull
    private Long colorId;

    @NotNull
    private Size size;

    @NotNull
    @Min(0)
    private Integer stockQuantity;

    public Long getColorId() { return colorId; }
    public void setColorId(Long colorId) { this.colorId = colorId; }

    public Size getSize() { return size; }
    public void setSize(Size size) { this.size = size; }

    public Integer getStockQuantity() { return stockQuantity; }
    public void setStockQuantity(Integer stockQuantity) { this.stockQuantity = stockQuantity; }
}
```

- [ ] **Step 2: Commit**

```bash
git add backend/src/main/java/com/shop/ecommerce/dto/ProductVariantRequest.java
git commit -m "feat: add ProductVariantRequest DTO"
```

---

## Task 12: ProductVariantService

**Files:**
- Create: `src/main/java/com/shop/ecommerce/service/ProductVariantService.java`

- [ ] **Step 1: Write the failing test first**

Create `src/test/java/com/shop/ecommerce/ProductVariantServiceTest.java`:

```java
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
```

- [ ] **Step 2: Create an `application-test.properties` for H2**

Create `src/test/resources/application-test.properties`:
```properties
spring.datasource.url=jdbc:h2:mem:testdb;DB_CLOSE_DELAY=-1
spring.datasource.driver-class-name=org.h2.Driver
spring.datasource.username=sa
spring.datasource.password=
spring.jpa.database-platform=org.hibernate.dialect.H2Dialect
spring.jpa.hibernate.ddl-auto=create-drop
spring.mail.host=localhost
spring.mail.port=25
spring.mail.username=test@test.com
spring.mail.password=test
app.frontend.url=http://localhost:3000
razorpay.key.id=test_key
razorpay.key.secret=test_secret
spring.security.jwt.private-key=keys/dev/private_key.pem
spring.security.jwt.public-key=keys/dev/public_key.pem
spring.security.jwt.expiration=900000
```

- [ ] **Step 3: Run tests — expect failure (class not found)**

```bash
cd backend && ./mvnw test -Dtest=ProductVariantServiceTest -q 2>&1 | tail -5
```
Expected: FAIL — `ProductVariantService` does not exist yet.

- [ ] **Step 4: Create ProductVariantService**

```java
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
```

- [ ] **Step 5: Run tests — expect all pass**

```bash
cd backend && ./mvnw test -Dtest=ProductVariantServiceTest -q 2>&1 | tail -5
```
Expected:
```
Tests run: 5, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

- [ ] **Step 6: Commit**

```bash
git add backend/src/main/java/com/shop/ecommerce/service/ProductVariantService.java \
        backend/src/test/java/com/shop/ecommerce/ProductVariantServiceTest.java \
        backend/src/test/resources/application-test.properties
git commit -m "feat: add ProductVariantService with tests"
```

---

## Task 13: Update ProductService

**Files:**
- Modify: `src/main/java/com/shop/ecommerce/service/ProductService.java`

- [ ] **Step 1: Remove colour management methods and stockQuantity from updateProduct**

Replace the entire `ProductService.java`:

```java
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
    private final String uploadDir = "uploads/";

    public ProductService(ProductRepository productRepository, ProductImageRepository productImageRepository) {
        this.productRepository = productRepository;
        this.productImageRepository = productImageRepository;
        File dir = new File(uploadDir);
        if (!dir.exists()) dir.mkdirs();
    }

    public Product saveProduct(Product product) {
        return productRepository.save(product);
    }

    public List<Product> listAllProducts() {
        return productRepository.findAll();
    }

    public List<Product> getNewestProducts(int limit) {
        return productRepository.findNewestProducts().stream()
                .limit(limit)
                .collect(java.util.stream.Collectors.toList());
    }

    public Product getProduct(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found: " + id));
    }

    public Product updateProduct(Long id, Product update) {
        Product existing = getProduct(id);
        existing.setName(update.getName());
        existing.setDescription(update.getDescription());
        existing.setCategory(update.getCategory());
        existing.setPrice(update.getPrice());
        existing.setLimitedEdition(update.getLimitedEdition());
        existing.setImageUrl(update.getImageUrl());
        return productRepository.save(existing);
    }

    public void deleteProduct(Long id) {
        productRepository.delete(getProduct(id));
    }

    public Product uploadProductImage(Long productId, MultipartFile file) throws IOException {
        Product product = getProduct(productId);
        if (file.isEmpty()) throw new IllegalArgumentException("File is empty");
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/"))
            throw new IllegalArgumentException("File must be an image");
        if (file.getSize() > 10 * 1024 * 1024)
            throw new IllegalArgumentException("File size must be less than 10MB");

        if (product.getImageUrl() != null && product.getImageUrl().startsWith("/uploads/")) {
            File existing = new File(uploadDir + product.getImageUrl().substring("/uploads/".length()));
            if (existing.exists()) existing.delete();
        }

        String ext = resolveExtension(file.getOriginalFilename());
        String filename = java.util.UUID.randomUUID() + ext;
        Files.write(Paths.get(uploadDir, filename), file.getBytes());
        product.setImageUrl("/uploads/" + filename);
        return productRepository.save(product);
    }

    public void deleteProductImage(Long productId) {
        Product product = getProduct(productId);
        deleteFile(product.getImageUrl());
        product.setImageUrl(null);
        productRepository.save(product);
    }

    public Product uploadMultipleProductImages(Long productId, List<MultipartFile> files) throws IOException {
        Product product = getProduct(productId);
        if (files == null || files.isEmpty()) throw new IllegalArgumentException("No files provided");

        List<ProductImage> images = product.getProductImages();
        if (images == null) images = new ArrayList<>();

        int nextOrder = images.size();
        for (MultipartFile file : files) {
            if (file.isEmpty()) continue;
            String contentType = file.getContentType();
            if (contentType == null || !contentType.startsWith("image/"))
                throw new IllegalArgumentException("All files must be images");
            if (file.getSize() > 10 * 1024 * 1024)
                throw new IllegalArgumentException("File size must be less than 10MB");

            String filename = java.util.UUID.randomUUID() + resolveExtension(file.getOriginalFilename());
            Files.write(Paths.get(uploadDir, filename), file.getBytes());

            ProductImage img = new ProductImage(product, "/uploads/" + filename);
            img.setDisplayOrder(nextOrder++);
            images.add(img);
        }

        productRepository.save(product);
        productRepository.flush();
        return productRepository.findById(productId).orElse(product);
    }

    public Product removeProductImage(Long productId, String imageUrl) {
        deleteFile(imageUrl);
        productImageRepository.deleteByProductIdAndImageUrl(productId, imageUrl);
        productRepository.flush();
        return productRepository.findById(productId).orElseThrow();
    }

    public void deleteAllProductImages(Long productId) {
        Product product = getProduct(productId);
        product.getImageUrls().forEach(this::deleteFile);
        productImageRepository.deleteByProductId(productId);
        productRepository.flush();
    }

    private void deleteFile(String imageUrl) {
        if (imageUrl != null && imageUrl.startsWith("/uploads/")) {
            File f = new File(uploadDir + imageUrl.substring("/uploads/".length()));
            if (f.exists()) f.delete();
        }
    }

    private String resolveExtension(String originalFilename) {
        return (originalFilename != null && originalFilename.contains("."))
                ? originalFilename.substring(originalFilename.lastIndexOf("."))
                : ".jpg";
    }
}
```

- [ ] **Step 2: Verify it compiles**

```bash
cd backend && ./mvnw compile -q
```
Expected: `BUILD SUCCESS`

- [ ] **Step 3: Commit**

```bash
git add backend/src/main/java/com/shop/ecommerce/service/ProductService.java
git commit -m "refactor: remove colour/stock management from ProductService"
```

---

## Task 14: Update ProductController — Add Variant Endpoints

**Files:**
- Modify: `src/main/java/com/shop/ecommerce/controller/ProductController.java`

- [ ] **Step 1: Replace colour endpoints with variant endpoints**

Replace the entire `ProductController.java`:

```java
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
```

- [ ] **Step 2: Verify it compiles**

```bash
cd backend && ./mvnw compile -q
```
Expected: `BUILD SUCCESS`

- [ ] **Step 3: Run all tests**

```bash
cd backend && ./mvnw test -q 2>&1 | tail -5
```
Expected: `BUILD SUCCESS`

- [ ] **Step 4: Commit**

```bash
git add backend/src/main/java/com/shop/ecommerce/controller/ProductController.java
git commit -m "feat: replace colour endpoints with variant CRUD in ProductController"
```

---

## Task 15: Full Integration Smoke Test

- [ ] **Step 1: Start the app on dev profile**

```bash
cd backend && ./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```
Expected: `Started EcommerceApplication` — no errors in console.

- [ ] **Step 2: Verify categories were seeded**

```bash
curl -s http://localhost:8080/api/categories | python3 -m json.tool
```
Expected: JSON array with 8 Fashion-Blush categories including "Palazzo".

- [ ] **Step 3: Verify products endpoint**

```bash
curl -s http://localhost:8080/api/products | python3 -m json.tool
```
Expected: JSON array (empty or with existing products). No `stockQuantity` or `colors` fields at the product level.

- [ ] **Step 4: Stop the app and commit final state**

```bash
git add -A
git commit -m "chore: backend rebrand and ProductVariant schema complete"
```

---

## Summary

After completing all tasks the backend will:
- Carry the Fashion-Blush brand in all config, emails, and seed data
- Run on a `fashionblush` PostgreSQL database with dev/prod profile separation
- Manage stock at the `ProductVariant` (product × colour × size) level
- Expose `/api/products/{id}/variants` CRUD endpoints for the admin panel
- Preserve size + colour on `OrderItem` for permanent order history
