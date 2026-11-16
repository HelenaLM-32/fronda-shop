package com.fronda.shop.catalog.dto;

import com.fronda.shop.catalog.Difficulty;
import com.fronda.shop.catalog.Light;
import com.fronda.shop.catalog.Placement;
import com.fronda.shop.catalog.Watering;

import java.math.BigDecimal;

/** Un producto tal como aparece en la cuadrícula del catálogo. */
public record ProductSummary(Long id, String name, String slug, String scientificName, String imageUrl,
                             String category, String categorySlug, Light light, Watering watering,
                             Difficulty difficulty, Boolean petSafe, Placement placement,
                             BigDecimal priceFrom, boolean inStock) {
}
