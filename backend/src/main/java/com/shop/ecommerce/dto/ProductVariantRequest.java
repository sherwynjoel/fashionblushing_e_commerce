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
