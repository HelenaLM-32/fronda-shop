package com.fronda.shop.catalog;

import java.math.BigDecimal;

/** Filtros opcionales del catálogo público. Un campo nulo significa «no filtrar por este criterio». */
public record ProductFilter(
        String category,
        String q,
        Light light,
        Watering watering,
        Difficulty difficulty,
        Placement placement,
        Boolean petSafe,
        BigDecimal minPrice,
        BigDecimal maxPrice,
        Boolean inStock) {
}
