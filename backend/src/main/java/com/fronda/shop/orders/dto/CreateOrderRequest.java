package com.fronda.shop.orders.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateOrderRequest(
        @NotBlank(message = "Name is required") @Size(max = 120) String shippingName,
        @NotBlank(message = "Address is required") @Size(max = 255) String shippingAddress,
        @NotBlank(message = "City is required") @Size(max = 100) String shippingCity,
        @NotBlank(message = "Postal code is required") @Size(max = 20) String shippingZip,
        @Size(max = 80) String shippingCountry) {
}
