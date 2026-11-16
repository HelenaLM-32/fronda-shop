package com.fronda.shop.catalog;

import com.fronda.shop.catalog.dto.ProductDetail;
import com.fronda.shop.catalog.dto.ProductSummary;
import com.fronda.shop.catalog.dto.VariantResponse;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;

/** Conversiones de entidad a DTO compartidas por los servicios públicos y de administración. */
public final class ProductMapper {

    private ProductMapper() {
    }

    public static VariantResponse toVariant(ProductVariant v) {
        return new VariantResponse(v.getId(), v.getSku(), v.getLabel(), v.getPrice(), v.getStock(),
                v.getLowStockThreshold(), v.isActive());
    }

    public static ProductSummary toSummary(Product p, List<ProductVariant> variants) {
        List<ProductVariant> active = variants.stream().filter(ProductVariant::isActive).toList();
        BigDecimal priceFrom = active.stream()
                .map(ProductVariant::getPrice)
                .min(Comparator.naturalOrder())
                .orElse(null);
        boolean inStock = active.stream().anyMatch(v -> v.getStock() > 0);
        return new ProductSummary(p.getId(), p.getName(), p.getSlug(), p.getScientificName(), p.getImageUrl(),
                p.getCategory().getName(), p.getCategory().getSlug(), p.getLight(), p.getWatering(),
                p.getDifficulty(), p.getPetSafe(), p.getPlacement(), priceFrom, inStock);
    }

    public static ProductDetail toDetail(Product p, List<ProductVariant> variants) {
        return new ProductDetail(p.getId(), p.getCategory().getId(), p.getCategory().getName(),
                p.getCategory().getSlug(), p.getName(), p.getSlug(), p.getScientificName(), p.getDescription(),
                p.getImageUrl(), p.getLight(), p.getWatering(), p.getDifficulty(), p.getPetSafe(),
                p.getPlacement(), p.isActive(), variants.stream().map(ProductMapper::toVariant).toList());
    }
}
