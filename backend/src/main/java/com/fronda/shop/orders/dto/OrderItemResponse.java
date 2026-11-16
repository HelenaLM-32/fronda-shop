package com.fronda.shop.orders.dto;

import java.math.BigDecimal;

public record OrderItemResponse(String productName, String variantLabel, int quantity,
                                BigDecimal unitPrice, BigDecimal lineTotal) {
}
