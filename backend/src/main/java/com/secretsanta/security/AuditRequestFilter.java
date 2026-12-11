package com.secretsanta.security;

import com.secretsanta.service.AuditLogService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class AuditRequestFilter extends OncePerRequestFilter {

    private final AuditLogService auditLogService;

    public AuditRequestFilter(AuditLogService auditLogService) {
        this.auditLogService = auditLogService;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String method = request.getMethod();
        if ("OPTIONS".equalsIgnoreCase(method)) {
            return true;
        }
        String path = request.getRequestURI();
        if (path == null || !path.startsWith("/api/")) {
            return true;
        }
        // Skip health checks (UptimeRobot), auth endpoints (logged with richer detail in AuthService),
        // and the audit-logs viewer endpoint itself to avoid self-logging noise.
        return path.startsWith("/api/health")
                || path.startsWith("/api/auth/")
                || path.startsWith("/api/admin/audit-logs");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        long startTime = System.currentTimeMillis();
        try {
            filterChain.doFilter(request, response);
        } finally {
            long durationMs = System.currentTimeMillis() - startTime;
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();

            String userEmail = null;
            String userRole = null;
            if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getPrincipal())) {
                userEmail = auth.getName();
                userRole = auth.getAuthorities().stream()
                        .map(GrantedAuthority::getAuthority)
                        .map(role -> role.startsWith("ROLE_") ? role.substring(5) : role)
                        .findFirst()
                        .orElse(null);
            }

            String clientIp = extractClientIp(request);
            String details = "Response time: " + durationMs + "ms";

            auditLogService.logRequest(
                    request.getMethod(),
                    request.getRequestURI(),
                    response.getStatus(),
                    userEmail,
                    userRole,
                    clientIp,
                    details
            );
        }
    }

    private String extractClientIp(HttpServletRequest request) {
        String xfHeader = request.getHeader("X-Forwarded-For");
        if (xfHeader == null || xfHeader.trim().isEmpty()) {
            return request.getRemoteAddr();
        }
        return xfHeader.split(",")[0].trim();
    }
}
