package com.fronda.shop.auth;

/** Los datos en los que confiamos de un token de ID de Google verificado. */
public record GoogleProfile(String subject, String email, boolean emailVerified, String name) {
}
