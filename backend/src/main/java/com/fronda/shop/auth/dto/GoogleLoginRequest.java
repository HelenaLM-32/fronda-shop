package com.fronda.shop.auth.dto;

import jakarta.validation.constraints.NotBlank;

/** El token de ID ("credential") que Google entrega al navegador tras «Iniciar sesión con Google». */
public record GoogleLoginRequest(@NotBlank(message = "idToken is required") String idToken) {
}
