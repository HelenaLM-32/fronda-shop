package com.fronda.shop.catalog.dto;

public record AdminCategoryResponse(Long id, String name, String slug, long productCount) {
}
