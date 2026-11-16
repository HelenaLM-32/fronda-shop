package com.fronda.shop.cart;

import com.fronda.shop.cart.dto.AddCartItemRequest;
import com.fronda.shop.cart.dto.CartResponse;
import com.fronda.shop.cart.dto.UpdateCartItemRequest;
import com.fronda.shop.security.AuthUser;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Carrito del usuario que ha iniciado sesión (guardado en la base de datos). */
@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    public CartResponse get(@AuthenticationPrincipal AuthUser user) {
        return cartService.getCart(user.id());
    }

    @PostMapping("/items")
    public CartResponse add(@AuthenticationPrincipal AuthUser user, @Valid @RequestBody AddCartItemRequest request) {
        return cartService.addItem(user.id(), request.variantId(), request.quantity());
    }

    @PatchMapping("/items/{variantId}")
    public CartResponse update(@AuthenticationPrincipal AuthUser user, @PathVariable Long variantId,
                               @Valid @RequestBody UpdateCartItemRequest request) {
        return cartService.setQuantity(user.id(), variantId, request.quantity());
    }

    @DeleteMapping("/items/{variantId}")
    public CartResponse remove(@AuthenticationPrincipal AuthUser user, @PathVariable Long variantId) {
        return cartService.removeItem(user.id(), variantId);
    }

    @DeleteMapping
    public CartResponse clear(@AuthenticationPrincipal AuthUser user) {
        return cartService.clear(user.id());
    }
}
