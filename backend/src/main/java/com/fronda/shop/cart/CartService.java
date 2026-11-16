package com.fronda.shop.cart;

import com.fronda.shop.cart.dto.CartItemResponse;
import com.fronda.shop.cart.dto.CartResponse;
import com.fronda.shop.catalog.Product;
import com.fronda.shop.catalog.ProductVariant;
import com.fronda.shop.catalog.ProductVariantRepository;
import com.fronda.shop.common.ApiErrorCode;
import com.fronda.shop.common.ApiException;
import com.fronda.shop.orders.ShippingPolicy;
import com.fronda.shop.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Service
public class CartService {

    private final CartItemRepository cartItemRepository;
    private final ProductVariantRepository variantRepository;
    private final UserRepository userRepository;

    public CartService(CartItemRepository cartItemRepository,
                       ProductVariantRepository variantRepository,
                       UserRepository userRepository) {
        this.cartItemRepository = cartItemRepository;
        this.variantRepository = variantRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public CartResponse getCart(Long userId) {
        return toResponse(cartItemRepository.findByUserIdWithDetails(userId));
    }

    @Transactional
    public CartResponse addItem(Long userId, Long variantId, int quantity) {
        ProductVariant variant = findBuyableVariant(variantId);
        CartItem item = cartItemRepository.findByUserIdAndVariantId(userId, variantId).orElse(null);

        int newQuantity = (item == null ? 0 : item.getQuantity()) + quantity;
        checkStock(variant, newQuantity);

        if (item == null) {
            item = new CartItem();
            item.setUser(userRepository.getReferenceById(userId));
            item.setVariant(variant);
        }
        item.setQuantity(newQuantity);
        cartItemRepository.save(item);
        return getCart(userId);
    }

    @Transactional
    public CartResponse setQuantity(Long userId, Long variantId, int quantity) {
        CartItem item = cartItemRepository.findByUserIdAndVariantId(userId, variantId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, ApiErrorCode.CART_ITEM_NOT_FOUND));
        checkStock(item.getVariant(), quantity);
        item.setQuantity(quantity);
        cartItemRepository.save(item);
        return getCart(userId);
    }

    @Transactional
    public CartResponse removeItem(Long userId, Long variantId) {
        cartItemRepository.findByUserIdAndVariantId(userId, variantId).ifPresent(cartItemRepository::delete);
        return getCart(userId);
    }

    @Transactional
    public CartResponse clear(Long userId) {
        cartItemRepository.deleteAll(cartItemRepository.findByUserIdWithDetails(userId));
        return new CartResponse(List.of(), 0, BigDecimal.ZERO.setScale(2), ShippingPolicy.FLAT_RATE);
    }

    private ProductVariant findBuyableVariant(Long variantId) {
        ProductVariant variant = variantRepository.findById(variantId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, ApiErrorCode.VARIANT_NOT_FOUND));
        if (!variant.isActive() || !variant.getProduct().isActive()) {
            throw new ApiException(HttpStatus.NOT_FOUND, ApiErrorCode.VARIANT_NOT_FOUND);
        }
        return variant;
    }

    private static void checkStock(ProductVariant variant, int wanted) {
        if (wanted > variant.getStock()) {
            if (variant.getStock() == 0) {
                throw new ApiException(HttpStatus.CONFLICT, ApiErrorCode.OUT_OF_STOCK);
            }
            throw new ApiException(HttpStatus.CONFLICT, ApiErrorCode.INSUFFICIENT_STOCK,
                    Map.of("available", variant.getStock()));
        }
    }

    private CartResponse toResponse(List<CartItem> items) {
        List<CartItemResponse> lines = items.stream().map(item -> {
            ProductVariant v = item.getVariant();
            Product p = v.getProduct();
            BigDecimal lineTotal = v.getPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
            boolean problem = !v.isActive() || !p.isActive() || v.getStock() < item.getQuantity();
            return new CartItemResponse(v.getId(), p.getName(), p.getSlug(), p.getImageUrl(), v.getLabel(),
                    v.getPrice(), item.getQuantity(), lineTotal, v.getStock(), problem);
        }).toList();

        int count = lines.stream().mapToInt(CartItemResponse::quantity).sum();
        BigDecimal total = lines.stream().map(CartItemResponse::lineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add).setScale(2);
        return new CartResponse(lines, count, total, ShippingPolicy.FLAT_RATE);
    }
}
