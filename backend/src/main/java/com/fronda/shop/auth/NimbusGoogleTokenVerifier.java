package com.fronda.shop.auth;

import com.fronda.shop.common.ApiException;
import com.fronda.shop.common.ApiErrorCode;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.JwtTimestampValidator;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Comprueba un token de ID de Google:
 *  1. la firma, usando las claves públicas de Google (descargadas y almacenadas en caché desde la URL JWKS),
 *  2. que no haya caducado,
 *  3. que lo haya emitido Google (iss),
 *  4. que se haya emitido PARA ESTA APLICACIÓN (aud = nuestro client id). Sin esta comprobación, se podría
 *     iniciar sesión aquí con un token que Google hubiera emitido para otra aplicación.
 */
@Component
public class NimbusGoogleTokenVerifier implements GoogleTokenVerifier {

    private static final Logger log = LoggerFactory.getLogger(NimbusGoogleTokenVerifier.class);

    private static final String GOOGLE_JWKS_URI = "https://www.googleapis.com/oauth2/v3/certs";
    private static final List<String> GOOGLE_ISSUERS = List.of("https://accounts.google.com", "accounts.google.com");

    private final String clientId;
    private final NimbusJwtDecoder decoder;

    public NimbusGoogleTokenVerifier(@Value("${fronda.google.client-id:}") String clientId) {
        this.clientId = clientId;
        // Las claves se obtienen de forma diferida al recibir el primer token, no al iniciar la aplicación.
        this.decoder = NimbusJwtDecoder.withJwkSetUri(GOOGLE_JWKS_URI).build();
        this.decoder.setJwtValidator(new DelegatingOAuth2TokenValidator<Jwt>(
                new JwtTimestampValidator(),
                issuerValidator(),
                audienceValidator(clientId)));
    }

    @Override
    public GoogleProfile verify(String idToken) {
        if (clientId == null || clientId.isBlank()) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, ApiErrorCode.GOOGLE_LOGIN_NOT_CONFIGURED);
        }

        Jwt jwt;
        try {
            jwt = decoder.decode(idToken);
        } catch (JwtException e) {
            log.warn("Google ID token rejected: {}", e.getMessage());
            throw new ApiException(HttpStatus.UNAUTHORIZED, ApiErrorCode.INVALID_GOOGLE_TOKEN);
        }

        String email = jwt.getClaimAsString("email");
        if (jwt.getSubject() == null || email == null) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, ApiErrorCode.INVALID_GOOGLE_TOKEN);
        }
        boolean emailVerified = Boolean.TRUE.equals(jwt.getClaimAsBoolean("email_verified"));
        return new GoogleProfile(jwt.getSubject(), email, emailVerified, jwt.getClaimAsString("name"));
    }

    private static OAuth2TokenValidator<Jwt> issuerValidator() {
        return jwt -> GOOGLE_ISSUERS.contains(jwt.getClaimAsString("iss"))
                ? OAuth2TokenValidatorResult.success()
                : OAuth2TokenValidatorResult.failure(
                        new OAuth2Error("invalid_token", "Token was not issued by Google", null));
    }

    private static OAuth2TokenValidator<Jwt> audienceValidator(String expectedClientId) {
        return jwt -> jwt.getAudience() != null && jwt.getAudience().contains(expectedClientId)
                ? OAuth2TokenValidatorResult.success()
                : OAuth2TokenValidatorResult.failure(
                        new OAuth2Error("invalid_token", "Token was not issued for this application", null));
    }
}
