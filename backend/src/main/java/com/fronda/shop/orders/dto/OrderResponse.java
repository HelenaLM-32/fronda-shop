package com.fronda.shop.orders.dto;

import com.fronda.shop.orders.OrderItem;
import com.fronda.shop.orders.OrderStatus;
import com.fronda.shop.orders.ShopOrder;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record OrderResponse(Long id, OrderStatus status, BigDecimal total, BigDecimal shippingCost, Instant createdAt,
                            String customerName, String customerEmail,
                            String shippingName, String shippingAddress, String shippingCity,
                            String shippingZip, String shippingCountry, List<OrderItemResponse> items) {

    public static OrderResponse from(ShopOrder o) {
        List<OrderItemResponse> items = o.getItems().stream().map(OrderResponse::toItem).toList();
        BigDecimal itemTotal = items.stream().map(OrderItemResponse::lineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        // Deriving this from the saved total keeps legacy orders (created before shipping fees) at zero.
        BigDecimal shippingCost = o.getTotal().subtract(itemTotal).max(BigDecimal.ZERO).setScale(2);
        return new OrderResponse(o.getId(), o.getStatus(), o.getTotal(), shippingCost, o.getCreatedAt(),
                o.getUser().getName(), o.getUser().getEmail(),
                o.getShippingName(), o.getShippingAddress(), o.getShippingCity(), o.getShippingZip(),
                o.getShippingCountry(), items);
    }

    private static OrderItemResponse toItem(OrderItem i) {
        return new OrderItemResponse(i.getProductName(), i.getVariantLabel(), i.getQuantity(), i.getUnitPrice(),
                i.getUnitPrice().multiply(BigDecimal.valueOf(i.getQuantity())));
    }
}
