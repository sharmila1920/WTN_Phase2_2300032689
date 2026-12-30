package com.agridirect.auth.dto;

import com.agridirect.auth.entity.Role;
import com.agridirect.auth.entity.User;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public final class AuthDtos {

    private AuthDtos() {
    }

    public record RegisterRequest(
            @NotBlank(message = "Full name is required")
            @Size(min = 2, max = 120)
            String fullName,

            @NotBlank(message = "Email is required")
            @Email(message = "Valid email is required")
            String email,

            @NotBlank(message = "Password is required")
            @Size(min = 6, max = 100, message = "Password must be at least 6 characters")
            String password,

            String phone,

            @NotNull(message = "Role is required (FARMER, CUSTOMER, RETAILER, WHOLESALER)")
            Role role,

            String location
    ) {
    }

    public record LoginRequest(
            @NotBlank(message = "Email is required")
            @Email
            String email,

            @NotBlank(message = "Password is required")
            String password
    ) {
    }

    public record UserResponse(
            Long id,
            String fullName,
            String email,
            String phone,
            Role role,
            String location,
            Instant createdAt
    ) {
        public static UserResponse from(User user) {
            return new UserResponse(
                    user.getId(),
                    user.getFullName(),
                    user.getEmail(),
                    user.getPhone(),
                    user.getRole(),
                    user.getLocation(),
                    user.getCreatedAt()
            );
        }
    }

    public record AuthResponse(
            String token,
            String tokenType,
            long expiresInMs,
            UserResponse user
    ) {
    }
}
