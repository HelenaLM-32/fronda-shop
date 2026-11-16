package com.fronda.shop.catalog.dto;

public record AdminProductRow(Long id, String name, String slug, String category, String imageUrl,
                              boolean active, int variantCount, int totalStock) {
}
