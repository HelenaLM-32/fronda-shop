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
import com.fronda.shop.user.UserResponse;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final GoogleTokenVerifier googleTokenVerifier;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService,
                       GoogleTokenVerifier googleTokenVerifier) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.googleTokenVerifier = googleTokenVerifier;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = normalize(request.email());
        if (userRepository.existsByEmail(email)) {
            throw new ApiException(HttpStatus.CONFLICT, ApiErrorCode.ACCOUNT_EMAIL_ALREADY_EXISTS);
        }

        User user = new User();
        user.setEmail(email);
        user.setName(request.name().trim());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(Role.USER);   // everyone registers as USER; admins are created by AdminBootstrapRunner

        User saved = userRepository.save(user);
        return toAuthResponse(saved);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        // El mismo error genérico para «email desconocido» y «contraseña incorrecta» impide averiguar qué emails existen.
        User user = userRepository.findByEmail(normalize(request.email()))
                .orElseThrow(AuthService::invalidCredentials);

        // Las cuentas que solo usan Google no tienen contraseña.
        if (user.getPasswordHash() == null
                || !passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw invalidCredentials();
        }
        return toAuthResponse(user);
    }

    /**
     * Inicia sesión (o crea una cuenta) con Google. El navegador envía el token de ID que recibió de Google;
     * lo verificamos y respondemos con NUESTRO PROPIO JWT, igual que en un inicio de sesión normal, para que
     * el resto de la API no dependa del método usado para iniciar sesión.
     */
    @Transactional
    public AuthResponse loginWithGoogle(GoogleLoginRequest request) {
        GoogleProfile profile = googleTokenVerifier.verify(request.idToken());
        if (!profile.emailVerified()) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, ApiErrorCode.GOOGLE_EMAIL_NOT_VERIFIED);
        }
        String email = normalize(profile.email());

        User user = userRepository.findByGoogleId(profile.subject())
                .orElseGet(() -> linkOrCreate(profile, email));
        return toAuthResponse(user);
    }

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(Long userId) {
        return userRepository.findById(userId)
                .map(UserResponse::from)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, ApiErrorCode.USER_NOT_FOUND));
    }

    private User linkOrCreate(GoogleProfile profile, String email) {
        return userRepository.findByEmail(email)
                .map(existing -> linkGoogleAccount(existing, profile))
                .orElseGet(() -> createGoogleUser(profile, email));
    }

    private User linkGoogleAccount(User existing, GoogleProfile profile) {
        if (existing.getGoogleId() != null && !existing.getGoogleId().equals(profile.subject())) {
            throw new ApiException(HttpStatus.CONFLICT, ApiErrorCode.GOOGLE_ACCOUNT_ALREADY_LINKED);
        }
        existing.setGoogleId(profile.subject());
        // No verificamos los emails al registrarse con contraseña, así que quien se registró primero
        // podría haber usado el email de otra persona. Google acaba de confirmar quién es su titular,
        // por eso descartamos la contraseña anterior: solo el titular real conserva el acceso (con Google).
        existing.setPasswordHash(null);
        return userRepository.save(existing);
    }

    private User createGoogleUser(GoogleProfile profile, String email) {
        String name = profile.name() == null || profile.name().isBlank()
                ? email.substring(0, email.indexOf('@'))
                : profile.name().trim();
        if (name.length() > 120) {
            name = name.substring(0, 120);
        }

        User user = new User();
        user.setEmail(email);
        user.setName(name);
        user.setGoogleId(profile.subject());   // no password: Google-only account
        user.setRole(Role.USER);
        return userRepository.save(user);
    }

    private AuthResponse toAuthResponse(User user) {
        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole());
        return new AuthResponse(token, UserResponse.from(user));
    }

    private static String normalize(String email) {
        return email.trim().toLowerCase();
    }

    private static ApiException invalidCredentials() {
        return new ApiException(HttpStatus.UNAUTHORIZED, ApiErrorCode.INVALID_CREDENTIALS);
    }
}
