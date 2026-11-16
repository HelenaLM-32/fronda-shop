package com.fronda.shop.catalog;

import com.fronda.shop.catalog.dto.AdminCategoryResponse;
import com.fronda.shop.catalog.dto.AdminProductRow;
import com.fronda.shop.catalog.dto.LowStockItem;
import com.fronda.shop.catalog.dto.ProductDetail;
import com.fronda.shop.catalog.dto.ProductRequest;
import com.fronda.shop.catalog.dto.VariantRequest;
import com.fronda.shop.catalog.dto.VariantResponse;
import com.fronda.shop.common.ApiErrorCode;
import com.fronda.shop.common.ApiException;
import com.fronda.shop.common.PageResponse;
import com.fronda.shop.common.Slugs;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/** Gestión del catálogo para administración: categorías, productos, variantes y stock. */
@Service
public class AdminCatalogService {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;

    public AdminCatalogService(CategoryRepository categoryRepository,
                               ProductRepository productRepository,
                               ProductVariantRepository variantRepository) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.variantRepository = variantRepository;
    }

    // ---------------- categorías ----------------

    @Transactional(readOnly = true)
    public List<AdminCategoryResponse> categories() {
        return categoryRepository.findAllByOrderByIdAsc().stream()
                .map(c -> new AdminCategoryResponse(c.getId(), c.getName(), c.getSlug(),
                        productRepository.countByCategoryId(c.getId())))
                .toList();
    }

    @Transactional
    public AdminCategoryResponse createCategory(String name) {
        String clean = name.trim();
        if (categoryRepository.existsByNameIgnoreCase(clean)) {
            throw new ApiException(HttpStatus.CONFLICT, ApiErrorCode.CATEGORY_ALREADY_EXISTS);
        }
        Category category = new Category();
        category.setName(clean);
        category.setSlug(Slugs.unique(Slugs.slugify(clean), categoryRepository::existsBySlug));
        Category saved = categoryRepository.save(category);
        return new AdminCategoryResponse(saved.getId(), saved.getName(), saved.getSlug(), 0);
    }

    @Transactional
    public AdminCategoryResponse renameCategory(Long id, String name) {
        Category category = findCategory(id);
        String clean = name.trim();
        if (!category.getName().equalsIgnoreCase(clean) && categoryRepository.existsByNameIgnoreCase(clean)) {
            throw new ApiException(HttpStatus.CONFLICT, ApiErrorCode.CATEGORY_ALREADY_EXISTS);
        }
        category.setName(clean);   // the slug stays the same so existing URLs keep working
        return new AdminCategoryResponse(category.getId(), category.getName(), category.getSlug(),
                productRepository.countByCategoryId(id));
    }

    @Transactional
    public void deleteCategory(Long id) {
        Category category = findCategory(id);
        if (productRepository.countByCategoryId(id) > 0) {
            throw new ApiException(HttpStatus.CONFLICT, ApiErrorCode.CATEGORY_HAS_PRODUCTS);
        }
        categoryRepository.delete(category);
    }

    // ---------------- productos ----------------

    @Transactional(readOnly = true)
    public PageResponse<AdminProductRow> products(String q, int page, int size) {
        PageRequest pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100),
                Sort.by(Sort.Direction.ASC, "name"));
        Page<Product> result = productRepository.findAll(ProductSpecifications.adminSearch(q), pageable);

        List<Long> ids = result.getContent().stream().map(Product::getId).toList();
        Map<Long, List<ProductVariant>> variants = ids.isEmpty()
                ? Map.of()
                : variantRepository.findByProductIdInOrderByIdAsc(ids).stream()
                        .collect(Collectors.groupingBy(v -> v.getProduct().getId()));

        return PageResponse.of(result.map(p -> {
            List<ProductVariant> vs = variants.getOrDefault(p.getId(), List.of());
            int totalStock = vs.stream().filter(ProductVariant::isActive).mapToInt(ProductVariant::getStock).sum();
            return new AdminProductRow(p.getId(), p.getName(), p.getSlug(), p.getCategory().getName(),
                    p.getImageUrl(), p.isActive(), vs.size(), totalStock);
        }));
    }

    @Transactional(readOnly = true)
    public ProductDetail product(Long id) {
        Product product = findProduct(id);
        return ProductMapper.toDetail(product, variantRepository.findByProductIdOrderByIdAsc(id));
    }

    @Transactional
    public ProductDetail createProduct(ProductRequest r) {
        Product product = new Product();
        apply(product, r);
        product.setSlug(Slugs.unique(Slugs.slugify(r.name()), productRepository::existsBySlug));
        product.setActive(r.active() == null || r.active());
        Product saved = productRepository.save(product);
        return ProductMapper.toDetail(saved, List.of());
    }

    @Transactional
    public ProductDetail updateProduct(Long id, ProductRequest r) {
        Product product = findProduct(id);
        apply(product, r);   // the slug is kept so product URLs do not change
        if (r.active() != null) {
            product.setActive(r.active());
        }
        return ProductMapper.toDetail(product, variantRepository.findByProductIdOrderByIdAsc(id));
    }

    /** Los productos no se eliminan (los pedidos antiguos los referencian); se ocultan de la tienda. */
    @Transactional
    public void deactivateProduct(Long id) {
        findProduct(id).setActive(false);
    }

    // ---------------- variantes y stock ----------------

    @Transactional
    public VariantResponse addVariant(Long productId, VariantRequest r) {
        Product product = findProduct(productId);
        String sku = r.sku().trim();
        if (variantRepository.existsBySku(sku)) {
            throw new ApiException(HttpStatus.CONFLICT, ApiErrorCode.SKU_ALREADY_IN_USE);
        }
        ProductVariant variant = new ProductVariant();
        variant.setProduct(product);
        variant.setSku(sku);
        applyVariant(variant, r);
        return ProductMapper.toVariant(variantRepository.save(variant));
    }

    @Transactional
    public VariantResponse updateVariant(Long variantId, VariantRequest r) {
        ProductVariant variant = findVariant(variantId);
        String sku = r.sku().trim();
        if (!sku.equals(variant.getSku()) && variantRepository.existsBySku(sku)) {
            throw new ApiException(HttpStatus.CONFLICT, ApiErrorCode.SKU_ALREADY_IN_USE);
        }
        variant.setSku(sku);
        applyVariant(variant, r);
        return ProductMapper.toVariant(variant);
    }

    @Transactional
    public VariantResponse setStock(Long variantId, int stock) {
        ProductVariant variant = findVariant(variantId);
        variant.setStock(stock);
        return ProductMapper.toVariant(variant);
    }

    @Transactional
    public void deactivateVariant(Long variantId) {
        findVariant(variantId).setActive(false);
    }

    @Transactional(readOnly = true)
    public List<LowStockItem> lowStock() {
        return variantRepository.findLowStock().stream()
                .map(v -> new LowStockItem(v.getId(), v.getSku(), v.getProduct().getName(), v.getLabel(),
                        v.getStock(), v.getLowStockThreshold()))
                .toList();
    }

    // ---------------- utilidades ----------------

    private void apply(Product product, ProductRequest r) {
        Category category = categoryRepository.findById(r.categoryId())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, ApiErrorCode.CATEGORY_NOT_FOUND));
        product.setCategory(category);
        product.setName(r.name().trim());
        product.setScientificName(blankToNull(r.scientificName()));
        product.setDescription(blankToNull(r.description()));
        product.setImageUrl(blankToNull(r.imageUrl()));
        product.setLight(r.light());
        product.setWatering(r.watering());
        product.setDifficulty(r.difficulty());
        product.setPetSafe(r.petSafe());
        product.setPlacement(r.placement());
    }

    private void applyVariant(ProductVariant variant, VariantRequest r) {
        variant.setLabel(r.label().trim());
        variant.setPrice(r.price());
        variant.setStock(r.stock());
        if (r.lowStockThreshold() != null) {
            variant.setLowStockThreshold(r.lowStockThreshold());
        }
        if (r.active() != null) {
            variant.setActive(r.active());
        }
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }

    private Category findCategory(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, ApiErrorCode.CATEGORY_NOT_FOUND));
    }

    private Product findProduct(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, ApiErrorCode.PRODUCT_NOT_FOUND));
    }

    private ProductVariant findVariant(Long id) {
        return variantRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, ApiErrorCode.VARIANT_NOT_FOUND));
    }
}
