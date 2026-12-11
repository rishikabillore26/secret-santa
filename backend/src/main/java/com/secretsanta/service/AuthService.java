package com.secretsanta.service;

import com.secretsanta.config.RateLimiterService;
import com.secretsanta.dto.request.LoginRequest;
import com.secretsanta.dto.request.RegisterRequest;
import com.secretsanta.dto.response.JwtAuthResponse;
import com.secretsanta.entity.Role;
import com.secretsanta.entity.User;
import com.secretsanta.exception.BadRequestException;
import com.secretsanta.repository.UserRepository;
import com.secretsanta.security.JwtTokenProvider;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;
    private final RateLimiterService rateLimiterService;
    private final AuditLogService auditLogService;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager,
                       JwtTokenProvider tokenProvider,
                       RateLimiterService rateLimiterService,
                       AuditLogService auditLogService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.tokenProvider = tokenProvider;
        this.rateLimiterService = rateLimiterService;
        this.auditLogService = auditLogService;
    }

    @Transactional
    public JwtAuthResponse register(RegisterRequest request) {
        return register(request, null);
    }

    @Transactional
    public JwtAuthResponse register(RegisterRequest request, String clientIp) {
        // Registration is always open for employees
        String normalizedEmail = request.getEmail().toLowerCase().trim();

        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            auditLogService.logAuthEvent("REGISTER_FAILED", normalizedEmail, null, "POST", "/api/auth/register", 400, clientIp, "Email already exists");
            throw new BadRequestException("An account with this email address already exists.");
        }

        // Security rule: Registration ALWAYS creates EMPLOYEE role only. Client cannot set role.
        User user = new User(
                request.getName().trim(),
                normalizedEmail,
                passwordEncoder.encode(request.getPassword()),
                Role.EMPLOYEE
        );

        userRepository.save(user);

        auditLogService.logAuthEvent("REGISTER", user.getEmail(), user.getRole().name(), "POST", "/api/auth/register", 201, clientIp, "New employee registered: " + user.getName());

        String token = tokenProvider.generateToken(user.getEmail(), user.getRole().name());
        return new JwtAuthResponse(token, user.getName(), user.getEmail(), user.getRole().name());
    }

    public JwtAuthResponse login(LoginRequest request, String clientIp) {
        String normalizedEmail = request.getEmail().toLowerCase().trim();
        String rateLimitKey = clientIp + "_" + normalizedEmail;

        if (rateLimiterService.isBlocked(rateLimitKey)) {
            auditLogService.logAuthEvent("LOGIN_BLOCKED", normalizedEmail, null, "POST", "/api/auth/login", 400, clientIp, "Blocked due to too many failed login attempts");
            throw new BadRequestException("Too many failed login attempts. Please wait 10 minutes before trying again.");
        }

        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(normalizedEmail, request.getPassword())
            );

            // Login successful
            rateLimiterService.loginSucceeded(rateLimitKey);

            User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                    .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));

            auditLogService.logAuthEvent("LOGIN_SUCCESS", user.getEmail(), user.getRole().name(), "POST", "/api/auth/login", 200, clientIp, "User logged in successfully");

            String token = tokenProvider.generateToken(user.getEmail(), user.getRole().name());
            return new JwtAuthResponse(token, user.getName(), user.getEmail(), user.getRole().name());
        } catch (AuthenticationException ex) {
            rateLimiterService.loginFailed(rateLimitKey);
            auditLogService.logAuthEvent("LOGIN_FAILED", normalizedEmail, null, "POST", "/api/auth/login", 401, clientIp, "Invalid email or password");
            throw new BadCredentialsException("Invalid email or password");
        }
    }

    public void logout(String bearerToken, String clientIp) {
        String email = null;
        String role = null;
        if (bearerToken != null && bearerToken.startsWith("Bearer ")) {
            String token = bearerToken.substring(7);
            if (tokenProvider.validateToken(token)) {
                email = tokenProvider.getEmailFromToken(token);
                User user = userRepository.findByEmailIgnoreCase(email).orElse(null);
                if (user != null) {
                    role = user.getRole().name();
                }
            }
        }
        auditLogService.logAuthEvent("LOGOUT", email, role, "POST", "/api/auth/logout", 200, clientIp, "User logged out");
    }
}
