package com.agridirect.gateway.filter;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.List;

@Component
public class JwtAuthGatewayFilter implements GlobalFilter, Ordered {

    private final SecretKey secretKey;

    private static final List<String> OPEN_PATHS = List.of(
            "/api/auth/login",
            "/api/auth/register",
            "/api/auth/refresh",
            "/api/auth/health",
            "/api/health",
            "/actuator",
            "/v3/api-docs",
            "/swagger-ui"
    );

    public JwtAuthGatewayFilter(
            @Value("${jwt.secret:AgriDirectSuperSecretJwtKeyForMicroservices2026SecureHMACSHA256!}") String secret) {
        this.secretKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest request = exchange.getRequest();
        String path = request.getURI().getPath();
        HttpMethod method = request.getMethod();

        if (HttpMethod.OPTIONS.equals(method)) {
            return chain.filter(exchange);
        }

        boolean isPublic = isPublicPath(path, method);
        String authHeader = request.getHeaders().getFirst(HttpHeaders.AUTHORIZATION);

        // If token is present even on a public route, parse & forward user headers
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7).trim();
            try {
                Claims claims = Jwts.parser()
                        .verifyWith(secretKey)
                        .build()
                        .parseSignedClaims(token)
                        .getPayload();

                ServerHttpRequest mutated = request.mutate()
                        .header("X-User-Id", String.valueOf(claims.get("userId")))
                        .header("X-User-Email", String.valueOf(claims.getSubject()))
                        .header("X-User-Role", String.valueOf(claims.get("role")))
                        .header("X-User-Name", String.valueOf(claims.get("fullName")))
                        .build();

                return chain.filter(exchange.mutate().request(mutated).build());
            } catch (Exception ex) {
                if (!isPublic) {
                    return writeError(exchange.getResponse(), HttpStatus.UNAUTHORIZED,
                            "Invalid or expired JWT token: " + ex.getMessage());
                }
                return chain.filter(exchange);
            }
        }

        if (isPublic) {
            return chain.filter(exchange);
        }

        return writeError(exchange.getResponse(), HttpStatus.UNAUTHORIZED,
                "Missing Authorization Bearer token");
    }

    private boolean isPublicPath(String path, HttpMethod method) {
        for (String open : OPEN_PATHS) {
            if (path.startsWith(open)) {
                return true;
            }
        }
        if (HttpMethod.GET.equals(method)) {
            if (path.startsWith("/api/products")
                    || path.startsWith("/api/categories")
                    || path.startsWith("/api/inventory/product")
                    || path.startsWith("/api/farmers/public")
                    || (path.matches("^/api/farmers/\\d+$"))
                    || path.equals("/api/farmers")) {
                return true;
            }
        }
        return false;
    }

    private Mono<Void> writeError(ServerHttpResponse response, HttpStatus status, String message) {
        response.setStatusCode(status);
        response.getHeaders().setContentType(MediaType.APPLICATION_JSON);
        String body = "{\"status\":" + status.value()
                + ",\"error\":\"" + status.getReasonPhrase()
                + "\",\"message\":\"" + message.replace("\"", "'") + "\"}";
        DataBuffer buffer = response.bufferFactory().wrap(body.getBytes(StandardCharsets.UTF_8));
        return response.writeWith(Mono.just(buffer));
    }

    @Override
    public int getOrder() {
        return -100;
    }
}
