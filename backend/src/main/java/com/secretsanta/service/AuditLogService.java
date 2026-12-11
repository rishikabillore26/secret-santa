package com.secretsanta.service;

import com.secretsanta.dto.response.AuditLogResponse;
import com.secretsanta.entity.AuditLog;
import com.secretsanta.repository.AuditLogRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class AuditLogService {

    private static final Logger log = LoggerFactory.getLogger(AuditLogService.class);

    private final AuditLogRepository auditLogRepository;

    public AuditLogService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    public void logAuthEvent(String action, String userEmail, String userRole,
                             String httpMethod, String endpoint, Integer statusCode,
                             String ipAddress, String details) {
        saveSafely("AUTH", action, userEmail, userRole, httpMethod, endpoint, statusCode, ipAddress, details);
    }

    public void logRequest(String httpMethod, String endpoint, Integer statusCode,
                           String userEmail, String userRole, String ipAddress, String details) {
        String action = truncate(httpMethod + " " + endpoint, 100);
        saveSafely("REQUEST", action, userEmail, userRole, httpMethod, endpoint, statusCode, ipAddress, details);
    }

    @Transactional(readOnly = true)
    public List<AuditLogResponse> getAuditLogs(String category) {
        List<AuditLog> logs;
        if (category != null && !category.isBlank() && !"ALL".equalsIgnoreCase(category)) {
            logs = auditLogRepository.findTop200ByCategoryOrderByCreatedAtDesc(category.toUpperCase());
        } else {
            logs = auditLogRepository.findTop200ByOrderByCreatedAtDesc();
        }
        return logs.stream()
                .map(entry -> new AuditLogResponse(
                        entry.getId(),
                        entry.getCategory(),
                        entry.getAction(),
                        entry.getUserEmail(),
                        entry.getUserRole(),
                        entry.getHttpMethod(),
                        entry.getEndpoint(),
                        entry.getStatusCode(),
                        entry.getIpAddress(),
                        entry.getDetails(),
                        entry.getCreatedAt()
                ))
                .collect(Collectors.toList());
    }

    private void saveSafely(String category, String action, String userEmail, String userRole,
                            String httpMethod, String endpoint, Integer statusCode,
                            String ipAddress, String details) {
        try {
            AuditLog entry = new AuditLog();
            entry.setCategory(truncate(category, 30));
            entry.setAction(truncate(action, 100));
            entry.setUserEmail(truncate(userEmail, 150));
            entry.setUserRole(truncate(userRole, 30));
            entry.setHttpMethod(truncate(httpMethod, 10));
            entry.setEndpoint(truncate(endpoint, 255));
            entry.setStatusCode(statusCode);
            entry.setIpAddress(truncate(ipAddress, 64));
            entry.setDetails(truncate(details, 500));
            auditLogRepository.save(entry);
        } catch (Exception ex) {
            log.warn("Failed to persist audit log [{} {}]: {}", category, action, ex.getMessage());
        }
    }

    private String truncate(String value, int maxLen) {
        if (value == null) {
            return null;
        }
        return value.length() <= maxLen ? value : value.substring(0, maxLen);
    }
}
