package com.fronda.shop.catalog.dto;

import com.fronda.shop.catalog.Category;

public record CategoryResponse(Long id, String name, String slug) {

    public static CategoryResponse from(Category c) {
        return new CategoryResponse(c.getId(), c.getName(), c.getSlug());
    }
}
