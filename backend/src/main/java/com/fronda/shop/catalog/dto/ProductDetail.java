package com.fronda.shop.catalog.dto;

import com.fronda.shop.catalog.Difficulty;
import com.fronda.shop.catalog.Light;
import com.fronda.shop.catalog.Placement;
import com.fronda.shop.catalog.Watering;

import java.util.List;

public record ProductDetail(Long id, Long categoryId, String category, String categorySlug, String name,
                            String slug, String scientificName, String description, String imageUrl,
                            Light light, Watering watering, Difficulty difficulty, Boolean petSafe,
                            Placement placement, boolean active, List<VariantResponse> variants) {
}
