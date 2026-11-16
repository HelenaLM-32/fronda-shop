package com.fronda.shop.catalog;

import com.fronda.shop.catalog.dto.AdminCategoryResponse;
import com.fronda.shop.catalog.dto.AdminProductRow;
import com.fronda.shop.catalog.dto.CategoryRequest;
import com.fronda.shop.catalog.dto.LowStockItem;
import com.fronda.shop.catalog.dto.ProductDetail;
import com.fronda.shop.catalog.dto.ProductRequest;
import com.fronda.shop.catalog.dto.StockRequest;
import com.fronda.shop.catalog.dto.VariantRequest;
import com.fronda.shop.catalog.dto.VariantResponse;
import com.fronda.shop.common.PageResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Todo lo que está bajo /api/admin requiere el rol ADMIN (ver SecurityConfig). */
@RestController
@RequestMapping("/api/admin")
public class AdminCatalogController {

    private final AdminCatalogService service;

    public AdminCatalogController(AdminCatalogService service) {
        this.service = service;
    }

    // ----- categorías -----
    @GetMapping("/categories")
    public List<AdminCategoryResponse> categories() {
        return service.categories();
    }

    @PostMapping("/categories")
    @ResponseStatus(HttpStatus.CREATED)
    public AdminCategoryResponse createCategory(@Valid @RequestBody CategoryRequest request) {
        return service.createCategory(request.name());
    }

    @PutMapping("/categories/{id}")
    public AdminCategoryResponse renameCategory(@PathVariable Long id, @Valid @RequestBody CategoryRequest request) {
        return service.renameCategory(id, request.name());
    }

    @DeleteMapping("/categories/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteCategory(@PathVariable Long id) {
        service.deleteCategory(id);
    }

    // ----- productos -----
    @GetMapping("/products")
    public PageResponse<AdminProductRow> products(@RequestParam(required = false) String q,
                                                  @RequestParam(defaultValue = "0") int page,
                                                  @RequestParam(defaultValue = "20") int size) {
        return service.products(q, page, size);
    }

    @GetMapping("/products/{id}")
    public ProductDetail product(@PathVariable Long id) {
        return service.product(id);
    }

    @PostMapping("/products")
    @ResponseStatus(HttpStatus.CREATED)
    public ProductDetail createProduct(@Valid @RequestBody ProductRequest request) {
        return service.createProduct(request);
    }

    @PutMapping("/products/{id}")
    public ProductDetail updateProduct(@PathVariable Long id, @Valid @RequestBody ProductRequest request) {
        return service.updateProduct(id, request);
    }

    @DeleteMapping("/products/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deactivateProduct(@PathVariable Long id) {
        service.deactivateProduct(id);
    }

    // ----- variantes y stock -----
    @PostMapping("/products/{productId}/variants")
    @ResponseStatus(HttpStatus.CREATED)
    public VariantResponse addVariant(@PathVariable Long productId, @Valid @RequestBody VariantRequest request) {
        return service.addVariant(productId, request);
    }

    @PutMapping("/variants/{id}")
    public VariantResponse updateVariant(@PathVariable Long id, @Valid @RequestBody VariantRequest request) {
        return service.updateVariant(id, request);
    }

    @PatchMapping("/variants/{id}/stock")
    public VariantResponse setStock(@PathVariable Long id, @Valid @RequestBody StockRequest request) {
        return service.setStock(id, request.stock());
    }

    @DeleteMapping("/variants/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deactivateVariant(@PathVariable Long id) {
        service.deactivateVariant(id);
    }

    @GetMapping("/stock/low")
    public List<LowStockItem> lowStock() {
        return service.lowStock();
    }
}
