package com.fronda.shop.security;

import com.fronda.shop.user.Role;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class JwtServiceTest {

    private static final String SECRET = "test-secret-test-secret-test-secret-123";
    private static final String OTHER_SECRET = "another-secret-another-secret-9876543";

    @Test
    void generatedTokenCanBeParsedBack() {
        JwtService jwtService = new JwtService(SECRET, 60);

        String token = jwtService.generateToken(7L, "ana@example.com", Role.ADMIN);
        Optional<AuthUser> parsed = jwtService.parse(token);

        assertTrue(parsed.isPresent());
        assertEquals(7L, parsed.get().id());
        assertEquals("ana@example.com", parsed.get().email());
        assertEquals(Role.ADMIN, parsed.get().role());
    }

    @Test
    void expiredTokenIsRejected() {
        JwtService jwtService = new JwtService(SECRET, -1);   // already expired when created

        String token = jwtService.generateToken(1L, "ana@example.com", Role.USER);

        assertTrue(jwtService.parse(token).isEmpty());
    }

    @Test
    void tokenSignedWithAnotherSecretIsRejected() {
        JwtService attacker = new JwtService(OTHER_SECRET, 60);
        JwtService server = new JwtService(SECRET, 60);

        String forgedToken = attacker.generateToken(1L, "ana@example.com", Role.ADMIN);

        assertTrue(server.parse(forgedToken).isEmpty());
    }

    @Test
    void garbageTokenIsRejected() {
        JwtService jwtService = new JwtService(SECRET, 60);

        assertTrue(jwtService.parse("not-a-jwt").isEmpty());
    }

    @Test
    void shortSecretIsNotAllowed() {
        assertThrows(IllegalStateException.class, () -> new JwtService("too-short", 60));
    }
}
