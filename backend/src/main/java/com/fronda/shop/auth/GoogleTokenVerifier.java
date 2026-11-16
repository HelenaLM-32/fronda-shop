package com.fronda.shop.auth;

/** Verifica un token de ID de Google y devuelve su perfil. Lanza ApiException (401) si no es válido. */
public interface GoogleTokenVerifier {

    GoogleProfile verify(String idToken);
}
