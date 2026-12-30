package com.agridirect.auth.service;

import com.agridirect.auth.dto.AuthDtos.*;
import com.agridirect.auth.entity.Role;
import com.agridirect.auth.entity.User;
import com.agridirect.auth.repository.UserRepository;
import com.agridirect.auth.security.JwtService;
import io.jsonwebtoken.Claims;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private AuthEventPublisher eventPublisher;

    private PasswordEncoder passwordEncoder;
    private JwtService jwtService;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder();
        jwtService = new JwtService("AgriDirectSuperSecretJwtKeyForMicroservices2026SecureHMACSHA256!", 3600000);
        authService = new AuthService(userRepository, passwordEncoder, jwtService, eventPublisher);
    }

    @Test
    void registerFarmer_returnsJwtWithRoleAndUserId() {
        when(userRepository.existsByEmailIgnoreCase("kisan@farm.in")).thenReturn(false);
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(42L);
            return u;
        });

        AuthResponse response = authService.register(new RegisterRequest(
                "Kisan Rao", "kisan@farm.in", "Secret@123", "+91-9000011111", Role.FARMER, "Punjab"));

        assertNotNull(response.token());
        assertEquals(Role.FARMER, response.user().role());
        Claims claims = jwtService.parseToken(response.token());
        assertEquals(42L, claims.get("userId", Number.class).longValue());
        assertEquals("FARMER", claims.get("role", String.class));
        verify(eventPublisher, times(1)).publishUserRegistered(any());
    }

    @Test
    void registerDuplicateEmail_throwsConflict() {
        when(userRepository.existsByEmailIgnoreCase("dup@farm.in")).thenReturn(true);

        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () ->
                authService.register(new RegisterRequest(
                        "Dup", "dup@farm.in", "Secret@123", null, Role.CUSTOMER, null)));
        assertEquals(409, ex.getStatusCode().value());
    }

    @Test
    void loginWithWrongPassword_throwsUnauthorized() {
        User u = new User("Anita", "anita@freshmart.in", passwordEncoder.encode("Correct@123"), null, Role.RETAILER, "Bengaluru");
        u.setId(3L);
        when(userRepository.findByEmailIgnoreCase("anita@freshmart.in")).thenReturn(Optional.of(u));

        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () ->
                authService.login(new LoginRequest("anita@freshmart.in", "Wrong@123")));
        assertEquals(401, ex.getStatusCode().value());
    }
}
