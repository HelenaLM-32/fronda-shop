package com.fronda.shop.security;

import com.fronda.shop.user.Role;

/** El usuario autenticado según el JWT (sin consultar la base de datos en cada solicitud). */
public record AuthUser(Long id, String email, Role role) {
}
