package com.fronda.shop.catalog.dto;

import java.math.BigDecimal;

public record VariantResponse(Long id, String sku, String label, BigDecimal price, int stock,
                              int lowStockThreshold, boolean active) {
}
