package com.fronda.shop.user;

/** Datos del usuario que devuelve la API. Nunca incluye el hash de la contraseña. */
public record UserResponse(Long id, String name, String email, Role role) {

    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getName(), user.getEmail(), user.getRole());
    }
}
