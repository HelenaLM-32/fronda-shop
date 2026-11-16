package com.fronda.shop.cart;

import com.fronda.shop.cart.dto.CartResponse;
import com.fronda.shop.catalog.Category;
import com.fronda.shop.catalog.Product;
import com.fronda.shop.catalog.ProductVariant;
import com.fronda.shop.catalog.ProductVariantRepository;
import com.fronda.shop.common.ApiException;
import com.fronda.shop.common.ApiErrorCode;
import com.fronda.shop.user.User;
import com.fronda.shop.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CartServiceTest {

    private static final Long USER_ID = 7L;

    @Mock private CartItemRepository cartItemRepository;
    @Mock private ProductVariantRepository variantRepository;
    @Mock private UserRepository userRepository;

    @InjectMocks private CartService cartService;

    @Test
    void addingANewItemCreatesTheCartLine() {
        ProductVariant variant = variant(1L, "14.90", 5);
        when(variantRepository.findById(1L)).thenReturn(Optional.of(variant));
        when(cartItemRepository.findByUserIdAndVariantId(USER_ID, 1L)).thenReturn(Optional.empty());
        when(userRepository.getReferenceById(USER_ID)).thenReturn(user());
        when(cartItemRepository.findByUserIdWithDetails(USER_ID)).thenReturn(List.of(line(variant, 2)));

        CartResponse cart = cartService.addItem(USER_ID, 1L, 2);

        ArgumentCaptor<CartItem> saved = ArgumentCaptor.forClass(CartItem.class);
        verify(cartItemRepository).save(saved.capture());
        assertEquals(2, saved.getValue().getQuantity());
        assertEquals(2, cart.itemCount());
        assertEquals(new BigDecimal("29.80"), cart.total());
        assertEquals(new BigDecimal("3.99"), cart.shippingCost());
    }

    @Test
    void addingAnItemAlreadyInTheCartAddsToItsQuantity() {
        ProductVariant variant = variant(1L, "14.90", 10);
        CartItem existing = line(variant, 2);
        when(variantRepository.findById(1L)).thenReturn(Optional.of(variant));
        when(cartItemRepository.findByUserIdAndVariantId(USER_ID, 1L)).thenReturn(Optional.of(existing));
        when(cartItemRepository.findByUserIdWithDetails(USER_ID)).thenReturn(List.of(existing));

        cartService.addItem(USER_ID, 1L, 3);

        assertEquals(5, existing.getQuantity());
        verify(cartItemRepository).save(existing);
    }

    @Test
    void cannotAddMoreThanTheStock() {
        ProductVariant variant = variant(1L, "14.90", 5);
        CartItem existing = line(variant, 2);
        when(variantRepository.findById(1L)).thenReturn(Optional.of(variant));
        when(cartItemRepository.findByUserIdAndVariantId(USER_ID, 1L)).thenReturn(Optional.of(existing));

        ApiException ex = assertThrows(ApiException.class, () -> cartService.addItem(USER_ID, 1L, 4));

        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        assertEquals(ApiErrorCode.INSUFFICIENT_STOCK, ex.getCode());
        assertEquals(5, ex.getDetails().get("available"));
        verify(cartItemRepository, never()).save(any());
    }

    @Test
    void outOfStockVariantCannotBeAdded() {
        ProductVariant variant = variant(1L, "14.90", 0);
        when(variantRepository.findById(1L)).thenReturn(Optional.of(variant));
        when(cartItemRepository.findByUserIdAndVariantId(USER_ID, 1L)).thenReturn(Optional.empty());

        ApiException ex = assertThrows(ApiException.class, () -> cartService.addItem(USER_ID, 1L, 1));

        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        assertEquals(ApiErrorCode.OUT_OF_STOCK, ex.getCode());
    }

    @Test
    void unknownVariantIsNotFound() {
        when(variantRepository.findById(99L)).thenReturn(Optional.empty());

        ApiException ex = assertThrows(ApiException.class, () -> cartService.addItem(USER_ID, 99L, 1));

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatus());
    }

    @Test
    void withdrawnProductCannotBeAdded() {
        ProductVariant variant = variant(1L, "14.90", 5);
        variant.getProduct().setActive(false);
        when(variantRepository.findById(1L)).thenReturn(Optional.of(variant));

        ApiException ex = assertThrows(ApiException.class, () -> cartService.addItem(USER_ID, 1L, 1));

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatus());
    }

    @Test
    void setQuantityAboveStockFails() {
        ProductVariant variant = variant(1L, "14.90", 3);
        when(cartItemRepository.findByUserIdAndVariantId(USER_ID, 1L)).thenReturn(Optional.of(line(variant, 1)));

        ApiException ex = assertThrows(ApiException.class, () -> cartService.setQuantity(USER_ID, 1L, 4));

        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
    }

    @Test
    void setQuantityOfAnItemNotInTheCartIsNotFound() {
        when(cartItemRepository.findByUserIdAndVariantId(USER_ID, 1L)).thenReturn(Optional.empty());

        ApiException ex = assertThrows(ApiException.class, () -> cartService.setQuantity(USER_ID, 1L, 2));

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatus());
    }

    @Test
    void cartFlagsLinesThatCanNoLongerBeBought() {
        ProductVariant lowStock = variant(1L, "10.00", 2);
        ProductVariant fine = variant(2L, "5.00", 9);
        when(cartItemRepository.findByUserIdWithDetails(USER_ID))
                .thenReturn(List.of(line(lowStock, 3), line(fine, 1)));

        CartResponse cart = cartService.getCart(USER_ID);

        assertTrue(cart.items().get(0).problem());
        assertEquals(2, cart.items().get(0).available());
        assertFalse(cart.items().get(1).problem());
        assertEquals(new BigDecimal("35.00"), cart.total());
    }

    // ---------- utilidades ----------

    private static ProductVariant variant(long id, String price, int stock) {
        Category category = new Category();
        category.setId(1L);
        category.setName("Plantas de interior");
        category.setSlug("plantas-de-interior");

        Product product = new Product();
        product.setId(id);
        product.setCategory(category);
        product.setName("Product " + id);
        product.setSlug("product-" + id);
        product.setActive(true);

        ProductVariant variant = new ProductVariant();
        variant.setId(id);
        variant.setProduct(product);
        variant.setSku("SKU-" + id);
        variant.setLabel("Maceta 12 cm");
        variant.setPrice(new BigDecimal(price));
        variant.setStock(stock);
        variant.setActive(true);
        return variant;
    }

    private static CartItem line(ProductVariant variant, int quantity) {
        CartItem item = new CartItem();
        item.setVariant(variant);
        item.setQuantity(quantity);
        return item;
    }

    private static User user() {
        User user = new User();
        user.setId(USER_ID);
        return user;
    }
}
