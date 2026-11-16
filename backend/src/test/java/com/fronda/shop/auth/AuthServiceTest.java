package com.fronda.shop.auth;

import com.fronda.shop.auth.dto.AuthResponse;
import com.fronda.shop.auth.dto.GoogleLoginRequest;
import com.fronda.shop.auth.dto.LoginRequest;
import com.fronda.shop.auth.dto.RegisterRequest;
import com.fronda.shop.common.ApiErrorCode;
import com.fronda.shop.common.ApiException;
import com.fronda.shop.security.JwtService;
import com.fronda.shop.user.Role;
import com.fronda.shop.user.User;
import com.fronda.shop.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private JwtService jwtService;
    @Mock private GoogleTokenVerifier googleTokenVerifier;

    @InjectMocks private AuthService authService;

    // ---------- registro ----------

    @Test
    void registerCreatesUserWithHashedPasswordAndUserRole() {
        when(userRepository.existsByEmail("ana@example.com")).thenReturn(false);
        when(passwordEncoder.encode("password123")).thenReturn("hashed");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User u = invocation.getArgument(0);
            u.setId(1L);
            return u;
        });
        when(jwtService.generateToken(1L, "ana@example.com", Role.USER)).thenReturn("the-token");

        // El email se normaliza (se eliminan espacios y se pasa a minúsculas) antes de guardarlo.
        AuthResponse response = authService.register(new RegisterRequest("Ana", "Ana@Example.com", "password123"));

        ArgumentCaptor<User> saved = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(saved.capture());
        assertEquals("ana@example.com", saved.getValue().getEmail());
        assertEquals("hashed", saved.getValue().getPasswordHash());
        assertEquals(Role.USER, saved.getValue().getRole());

        assertEquals("the-token", response.token());
        assertEquals("ana@example.com", response.user().email());
        assertEquals(Role.USER, response.user().role());
    }

    @Test
    void registerWithExistingEmailFailsWithConflict() {
        when(userRepository.existsByEmail("ana@example.com")).thenReturn(true);

        ApiException ex = assertThrows(ApiException.class,
                () -> authService.register(new RegisterRequest("Ana", "ana@example.com", "password123")));

        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        verify(userRepository, never()).save(any());
    }

    // ---------- inicio de sesión ----------

    @Test
    void loginWithCorrectPasswordReturnsToken() {
        User user = userWith(5L, "ana@example.com", "hashed", Role.USER);
        when(userRepository.findByEmail("ana@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("password123", "hashed")).thenReturn(true);
        when(jwtService.generateToken(5L, "ana@example.com", Role.USER)).thenReturn("the-token");

        AuthResponse response = authService.login(new LoginRequest("ana@example.com", "password123"));

        assertEquals("the-token", response.token());
        assertEquals(5L, response.user().id());
    }

    @Test
    void loginWithWrongPasswordFailsWithUnauthorized() {
        User user = userWith(5L, "ana@example.com", "hashed", Role.USER);
        when(userRepository.findByEmail("ana@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrong-password", "hashed")).thenReturn(false);

        ApiException ex = assertThrows(ApiException.class,
                () -> authService.login(new LoginRequest("ana@example.com", "wrong-password")));

        assertEquals(HttpStatus.UNAUTHORIZED, ex.getStatus());
        verifyNoInteractions(jwtService);
    }

    @Test
    void loginWithUnknownEmailFailsWithSameError() {
        when(userRepository.findByEmail("nobody@example.com")).thenReturn(Optional.empty());

        ApiException ex = assertThrows(ApiException.class,
                () -> authService.login(new LoginRequest("nobody@example.com", "password123")));

        assertEquals(HttpStatus.UNAUTHORIZED, ex.getStatus());
        assertEquals(ApiErrorCode.INVALID_CREDENTIALS, ex.getCode());
    }

    @Test
    void loginOfGoogleOnlyAccountWithPasswordFails() {
        User googleUser = userWith(9L, "g@example.com", null, Role.USER);
        when(userRepository.findByEmail("g@example.com")).thenReturn(Optional.of(googleUser));

        ApiException ex = assertThrows(ApiException.class,
                () -> authService.login(new LoginRequest("g@example.com", "password123")));

        assertEquals(HttpStatus.UNAUTHORIZED, ex.getStatus());
        verify(passwordEncoder, never()).matches(any(), any());
    }

    // ---------- inicio de sesión con Google ----------

    @Test
    void googleLoginCreatesNewGoogleOnlyUser() {
        when(googleTokenVerifier.verify("id-token"))
                .thenReturn(new GoogleProfile("g-1", "New@Example.com", true, "New Person"));
        when(userRepository.findByGoogleId("g-1")).thenReturn(Optional.empty());
        when(userRepository.findByEmail("new@example.com")).thenReturn(Optional.empty());
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User u = invocation.getArgument(0);
            u.setId(11L);
            return u;
        });
        when(jwtService.generateToken(11L, "new@example.com", Role.USER)).thenReturn("the-token");

        AuthResponse response = authService.loginWithGoogle(new GoogleLoginRequest("id-token"));

        ArgumentCaptor<User> saved = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(saved.capture());
        assertEquals("g-1", saved.getValue().getGoogleId());
        assertNull(saved.getValue().getPasswordHash());
        assertEquals("New Person", saved.getValue().getName());
        assertEquals(Role.USER, saved.getValue().getRole());
        assertEquals("the-token", response.token());
    }

    @Test
    void googleLoginOfKnownGoogleUserDoesNotCreateAnything() {
        User existing = userWith(4L, "ana@example.com", null, Role.USER);
        existing.setGoogleId("g-4");
        when(googleTokenVerifier.verify("id-token"))
                .thenReturn(new GoogleProfile("g-4", "ana@example.com", true, "Ana"));
        when(userRepository.findByGoogleId("g-4")).thenReturn(Optional.of(existing));
        when(jwtService.generateToken(4L, "ana@example.com", Role.USER)).thenReturn("the-token");

        AuthResponse response = authService.loginWithGoogle(new GoogleLoginRequest("id-token"));

        assertEquals("the-token", response.token());
        verify(userRepository, never()).save(any());
    }

    @Test
    void googleLoginLinksExistingPasswordAccountAndDiscardsItsPassword() {
        User existing = userWith(5L, "ana@example.com", "hashed", Role.USER);
        when(googleTokenVerifier.verify("id-token"))
                .thenReturn(new GoogleProfile("g-5", "ana@example.com", true, "Ana"));
        when(userRepository.findByGoogleId("g-5")).thenReturn(Optional.empty());
        when(userRepository.findByEmail("ana@example.com")).thenReturn(Optional.of(existing));
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(jwtService.generateToken(5L, "ana@example.com", Role.USER)).thenReturn("the-token");

        authService.loginWithGoogle(new GoogleLoginRequest("id-token"));

        // Los emails no se verifican al registrarse, así que ya no se puede confiar en la contraseña anterior.
        assertEquals("g-5", existing.getGoogleId());
        assertNull(existing.getPasswordHash());
    }

    @Test
    void googleLoginFailsWhenEmailBelongsToAnotherGoogleAccount() {
        User existing = userWith(6L, "ana@example.com", null, Role.USER);
        existing.setGoogleId("g-OTHER");
        when(googleTokenVerifier.verify("id-token"))
                .thenReturn(new GoogleProfile("g-6", "ana@example.com", true, "Ana"));
        when(userRepository.findByGoogleId("g-6")).thenReturn(Optional.empty());
        when(userRepository.findByEmail("ana@example.com")).thenReturn(Optional.of(existing));

        ApiException ex = assertThrows(ApiException.class,
                () -> authService.loginWithGoogle(new GoogleLoginRequest("id-token")));

        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        verify(userRepository, never()).save(any());
    }

    @Test
    void googleLoginWithUnverifiedEmailIsRejected() {
        when(googleTokenVerifier.verify("id-token"))
                .thenReturn(new GoogleProfile("g-7", "ana@example.com", false, "Ana"));

        ApiException ex = assertThrows(ApiException.class,
                () -> authService.loginWithGoogle(new GoogleLoginRequest("id-token")));

        assertEquals(HttpStatus.UNAUTHORIZED, ex.getStatus());
        verifyNoInteractions(userRepository);
    }

    @Test
    void googleLoginWithInvalidTokenPropagatesTheError() {
        when(googleTokenVerifier.verify("bad-token"))
                .thenThrow(new ApiException(HttpStatus.UNAUTHORIZED, ApiErrorCode.INVALID_GOOGLE_TOKEN));

        ApiException ex = assertThrows(ApiException.class,
                () -> authService.loginWithGoogle(new GoogleLoginRequest("bad-token")));

        assertEquals(HttpStatus.UNAUTHORIZED, ex.getStatus());
        verifyNoInteractions(userRepository);
        verifyNoInteractions(jwtService);
    }

    private static User userWith(Long id, String email, String passwordHash, Role role) {
        User user = new User();
        user.setId(id);
        user.setEmail(email);
        user.setName("Test");
        user.setPasswordHash(passwordHash);
        user.setRole(role);
        return user;
    }
}
