package com.fronda.shop.orders.dto;

import com.fronda.shop.orders.OrderStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateStatusRequest(@NotNull(message = "status is required") OrderStatus status) {
}
