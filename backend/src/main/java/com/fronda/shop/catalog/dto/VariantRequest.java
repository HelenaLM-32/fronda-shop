package com.fronda.shop.catalog.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record VariantRequest(
        @NotBlank(message = "SKU is required") @Size(max = 40) String sku,
        @NotBlank(message = "Label is required") @Size(max = 80) String label,
        @NotNull(message = "Price is required")
        @DecimalMin(value = "0.00", message = "Price cannot be negative")
        @Digits(integer = 6, fraction = 2, message = "Price has too many digits") BigDecimal price,
        @NotNull(message = "Stock is required") @Min(value = 0, message = "Stock cannot be negative") Integer stock,
        @Min(value = 0, message = "Threshold cannot be negative") Integer lowStockThreshold,
        Boolean active) {
}
