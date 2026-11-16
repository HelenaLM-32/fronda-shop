package com.fronda.shop.orders.dto;

import com.fronda.shop.orders.OrderStatus;
import com.fronda.shop.orders.ShopOrder;

import java.math.BigDecimal;
import java.time.Instant;

/** Una fila de la lista de pedidos de administración. */
public record OrderSummary(Long id, String customerName, String customerEmail, OrderStatus status,
                           BigDecimal total, Instant createdAt) {

    public static OrderSummary from(ShopOrder o) {
        return new OrderSummary(o.getId(), o.getUser().getName(), o.getUser().getEmail(), o.getStatus(),
                o.getTotal(), o.getCreatedAt());
    }
}
