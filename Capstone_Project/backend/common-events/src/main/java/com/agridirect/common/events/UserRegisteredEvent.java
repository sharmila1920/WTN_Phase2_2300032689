package com.agridirect.common.events;

import java.time.Instant;

public record UserRegisteredEvent(
        Long userId,
        String email,
        String fullName,
        String phone,
        String role,
        String location,
        Instant occurredAt
) {
}
