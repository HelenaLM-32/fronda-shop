package com.fronda.shop.auth.dto;

import com.fronda.shop.user.UserResponse;

public record AuthResponse(String token, UserResponse user) {
}
