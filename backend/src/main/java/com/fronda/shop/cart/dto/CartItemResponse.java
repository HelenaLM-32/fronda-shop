package com.fronda.shop.cart.dto;

import java.math.BigDecimal;

/** {@code problem} es true cuando el artículo ya no se puede comprar tal como está (falta de stock o está retirado). */
public record CartItemResponse(Long variantId, String productName, String productSlug, String imageUrl,
                               String variantLabel, BigDecimal unitPrice, int quantity, BigDecimal lineTotal,
                               int available, boolean problem) {
}
