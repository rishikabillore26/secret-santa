package com.secretsanta.controller;

import com.secretsanta.dto.request.LoginRequest;
import com.secretsanta.dto.request.RegisterRequest;
import com.secretsanta.dto.response.JwtAuthResponse;
import com.secretsanta.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<JwtAuthResponse> register(@Valid @RequestBody RegisterRequest request,
                                                    HttpServletRequest servletRequest) {
        String clientIp = getClientIp(servletRequest);
        JwtAuthResponse response = authService.register(request, clientIp);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @PostMapping("/login")
    public ResponseEntity<JwtAuthResponse> login(@Valid @RequestBody LoginRequest request,
                                                 HttpServletRequest servletRequest) {
        String clientIp = getClientIp(servletRequest);
        JwtAuthResponse response = authService.login(request, clientIp);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/logout")
    public ResponseEntity<java.util.Map<String, String>> logout(HttpServletRequest servletRequest) {
        String clientIp = getClientIp(servletRequest);
        String authHeader = servletRequest.getHeader("Authorization");
        authService.logout(authHeader, clientIp);
        return ResponseEntity.ok(java.util.Map.of("message", "Logged out successfully"));
    }

    private String getClientIp(HttpServletRequest request) {
        String xfHeader = request.getHeader("X-Forwarded-For");
        if (xfHeader == null || xfHeader.trim().isEmpty()) {
            return request.getRemoteAddr();
        }
        return xfHeader.split(",")[0].trim();
    }
}
