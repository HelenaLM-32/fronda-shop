package com.fronda.shop.config;

import com.fronda.shop.user.Role;
import com.fronda.shop.user.User;
import com.fronda.shop.user.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Al iniciar, crea el usuario administrador (o asigna el rol ADMIN a uno existente) usando
 * APP_ADMIN_EMAIL y APP_ADMIN_PASSWORD. Intencionadamente, NO hay un endpoint HTTP para crear administradores.
 */
@Component
public class AdminBootstrapRunner implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrapRunner.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final String adminEmail;
    private final String adminPassword;

    public AdminBootstrapRunner(UserRepository userRepository,
                                PasswordEncoder passwordEncoder,
                                @Value("${fronda.admin.email:}") String adminEmail,
                                @Value("${fronda.admin.password:}") String adminPassword) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (adminEmail.isBlank() || adminPassword.isBlank()) {
            log.info("Admin bootstrap skipped (APP_ADMIN_EMAIL / APP_ADMIN_PASSWORD not set)");
            return;
        }
        if (adminPassword.length() < 8) {
            log.warn("Admin bootstrap skipped: APP_ADMIN_PASSWORD must have at least 8 characters");
            return;
        }

        String email = adminEmail.trim().toLowerCase();
        userRepository.findByEmail(email).ifPresentOrElse(
                existing -> {
                    if (existing.getRole() != Role.ADMIN) {
                        existing.setRole(Role.ADMIN);
                        userRepository.save(existing);
                        log.info("Existing user {} promoted to ADMIN", email);
                    }
                },
                () -> {
                    User admin = new User();
                    admin.setEmail(email);
                    admin.setName("Admin");
                    admin.setPasswordHash(passwordEncoder.encode(adminPassword));
                    admin.setRole(Role.ADMIN);
                    userRepository.save(admin);
                    log.info("Admin user {} created", email);
                });
    }
}
