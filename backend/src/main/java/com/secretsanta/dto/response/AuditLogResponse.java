package com.secretsanta.dto.response;

import java.time.LocalDateTime;

public class AuditLogResponse {
    private Long id;
    private String category;
    private String action;
    private String userEmail;
    private String userRole;
    private String httpMethod;
    private String endpoint;
    private Integer statusCode;
    private String ipAddress;
    private String details;
    private LocalDateTime createdAt;

    public AuditLogResponse() {
    }

    public AuditLogResponse(Long id, String category, String action, String userEmail, String userRole,
                            String httpMethod, String endpoint, Integer statusCode, String ipAddress,
                            String details, LocalDateTime createdAt) {
        this.id = id;
        this.category = category;
        this.action = action;
        this.userEmail = userEmail;
        this.userRole = userRole;
        this.httpMethod = httpMethod;
        this.endpoint = endpoint;
        this.statusCode = statusCode;
        this.ipAddress = ipAddress;
        this.details = details;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public String getCategory() {
        return category;
    }

    public String getAction() {
        return action;
    }

    public String getUserEmail() {
        return userEmail;
    }

    public String getUserRole() {
        return userRole;
    }

    public String getHttpMethod() {
        return httpMethod;
    }

    public String getEndpoint() {
        return endpoint;
    }

    public Integer getStatusCode() {
        return statusCode;
    }

    public String getIpAddress() {
        return ipAddress;
    }

    public String getDetails() {
        return details;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
