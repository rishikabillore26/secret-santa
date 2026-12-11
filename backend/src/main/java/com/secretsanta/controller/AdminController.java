package com.secretsanta.controller;

import com.secretsanta.dto.request.AssignSantaRequest;
import com.secretsanta.dto.response.AdminDashboardResponse;
import com.secretsanta.dto.response.AuditLogResponse;
import com.secretsanta.dto.response.CandidateDto;
import com.secretsanta.dto.response.WishResponse;
import com.secretsanta.service.AdminService;
import com.secretsanta.service.AuditLogService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;
    private final AuditLogService auditLogService;

    public AdminController(AdminService adminService, AuditLogService auditLogService) {
        this.adminService = adminService;
        this.auditLogService = auditLogService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<AdminDashboardResponse> getDashboard() {
        AdminDashboardResponse response = adminService.getDashboard();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/employees/{santaId}/candidates")
    public ResponseEntity<List<CandidateDto>> getCandidatesForSanta(@PathVariable Long santaId) {
        List<CandidateDto> candidates = adminService.getCandidatesForSanta(santaId);
        return ResponseEntity.ok(candidates);
    }

    @PostMapping("/assign")
    public ResponseEntity<Map<String, String>> assignSecretSanta(@Valid @RequestBody AssignSantaRequest request) {
        adminService.assignSecretSanta(request.getSantaId(), request.getRecipientId());
        return ResponseEntity.ok(Map.of("message", "Secret Santa assigned successfully!"));
    }

    @DeleteMapping("/assignments/{santaId}")
    public ResponseEntity<Map<String, String>> removeAssignment(@PathVariable Long santaId) {
        adminService.removeAssignment(santaId);
        return ResponseEntity.ok(Map.of("message", "Secret Santa assignment removed successfully!"));
    }

    @GetMapping("/employees/{userId}/wishes")
    public ResponseEntity<List<WishResponse>> getEmployeeWishes(@PathVariable Long userId) {
        List<WishResponse> wishes = adminService.getEmployeeWishes(userId);
        return ResponseEntity.ok(wishes);
    }

    @GetMapping("/audit-logs")
    public ResponseEntity<List<AuditLogResponse>> getAuditLogs(@RequestParam(required = false) String category) {
        List<AuditLogResponse> logs = auditLogService.getAuditLogs(category);
        return ResponseEntity.ok(logs);
    }
}
