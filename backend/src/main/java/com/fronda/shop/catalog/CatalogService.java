package com.fronda.shop.catalog;

import com.fronda.shop.catalog.dto.CategoryResponse;
import com.fronda.shop.catalog.dto.ProductDetail;
import com.fronda.shop.catalog.dto.ProductSummary;
import com.fronda.shop.common.ApiErrorCode;
import com.fronda.shop.common.ApiException;
import com.fronda.shop.common.PageResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/** Catálogo público (solo lectura). */
@Service
public class CatalogService {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;

    public CatalogService(CategoryRepository categoryRepository,
                          ProductRepository productRepository,
                          ProductVariantRepository variantRepository) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.variantRepository = variantRepository;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> categories() {
        return categoryRepository.findAllByOrderByIdAsc().stream().map(CategoryResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<ProductSummary> search(ProductFilter filter, String sort, int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 48);

        Page<Product> result = productRepository.findAll(
                ProductSpecifications.publicCatalog(filter),
                PageRequest.of(safePage, safeSize, toSort(sort)));

        // Una sola consulta para las variantes de toda la página (evita una consulta por producto).
        Map<Long, List<ProductVariant>> variants = variantsByProduct(result.getContent());
        return PageResponse.of(result.map(p -> ProductMapper.toSummary(p, variants.getOrDefault(p.getId(), List.of()))));
    }

    @Transactional(readOnly = true)
    public ProductDetail getBySlug(String slug) {
        Product product = productRepository.findBySlug(slug)
                .filter(Product::isActive)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, ApiErrorCode.PRODUCT_NOT_FOUND));
        List<ProductVariant> activeVariants = variantRepository.findByProductIdOrderByIdAsc(product.getId())
                .stream().filter(ProductVariant::isActive).toList();
        return ProductMapper.toDetail(product, activeVariants);
    }

    Map<Long, List<ProductVariant>> variantsByProduct(Collection<Product> products) {
        if (products.isEmpty()) {
            return new HashMap<>();
        }
        List<Long> ids = products.stream().map(Product::getId).toList();
        return variantRepository.findByProductIdInOrderByIdAsc(ids).stream()
                .collect(Collectors.groupingBy(v -> v.getProduct().getId()));
    }

    private static Sort toSort(String sort) {
        if (sort == null) {
            return Sort.by(Sort.Direction.ASC, "name");
        }
        return switch (sort) {
            case "name_desc" -> Sort.by(Sort.Direction.DESC, "name");
            case "newest" -> Sort.by(Sort.Direction.DESC, "createdAt").and(Sort.by("id"));
            default -> Sort.by(Sort.Direction.ASC, "name");
        };
    }
}
