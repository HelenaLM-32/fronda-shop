package com.fronda.shop.catalog.dto;

public record LowStockItem(Long variantId, String sku, String productName, String variantLabel,
                           int stock, int threshold) {
}
