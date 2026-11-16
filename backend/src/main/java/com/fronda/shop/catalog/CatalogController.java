package com.fronda.shop.catalog;

import com.fronda.shop.catalog.dto.CategoryResponse;
import com.fronda.shop.catalog.dto.ProductDetail;
import com.fronda.shop.catalog.dto.ProductSummary;
import com.fronda.shop.common.PageResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.List;

/** Endpoints públicos: no es necesario iniciar sesión. */
@RestController
@RequestMapping("/api")
public class CatalogController {

    private final CatalogService catalogService;

    public CatalogController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping("/categories")
    public List<CategoryResponse> categories() {
        return catalogService.categories();
    }

    @GetMapping("/products")
    public PageResponse<ProductSummary> products(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Light light,
            @RequestParam(required = false) Watering watering,
            @RequestParam(required = false) Difficulty difficulty,
            @RequestParam(required = false) Placement placement,
            @RequestParam(required = false) Boolean petSafe,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Boolean inStock,
            @RequestParam(required = false) String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        ProductFilter filter = new ProductFilter(category, q, light, watering, difficulty, placement,
                petSafe, minPrice, maxPrice, inStock);
        return catalogService.search(filter, sort, page, size);
    }

    @GetMapping("/products/{slug}")
    public ProductDetail product(@PathVariable String slug) {
        return catalogService.getBySlug(slug);
    }
}
