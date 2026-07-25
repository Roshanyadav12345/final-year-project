package com.meroghar.controller;

import com.meroghar.dto.ApiResponse;
import com.meroghar.model.User;
import com.meroghar.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/analytics")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAnalytics() {
        return ResponseEntity.ok(ApiResponse.<Map<String, Object>>builder()
                .success(true)
                .message("Analytics retrieved successfully")
                .data(adminService.getPlatformAnalytics())
                .build());
    }

    @GetMapping("/users")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getAllUsers() {
        List<Map<String, Object>> users = adminService.getAllUsers().stream()
                .map(u -> Map.<String, Object>of(
                        "id", u.getId(),
                        "name", u.getName(),
                        "email", u.getEmail(),
                        "role", u.getRole(),
                        "isVerified", u.isVerified(),
                        "isBanned", u.isBanned()
                ))
                .collect(Collectors.toList());

        return ResponseEntity.ok(ApiResponse.<List<Map<String, Object>>>builder()
                .success(true)
                .message("Users retrieved successfully")
                .data(users)
                .build());
    }

    @PatchMapping("/users/{id}/status")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Object>> toggleUserStatus(
            @PathVariable UUID id,
            @RequestBody Map<String, Boolean> payload) {
        
        boolean isBanned = payload.get("isBanned");
        adminService.toggleUserStatus(id, isBanned);
        
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .message(isBanned ? "User banned successfully" : "User unbanned successfully")
                .data(null)
                .build());
    }

    @DeleteMapping("/properties/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Object>> deleteProperty(@PathVariable UUID id) {
        adminService.deleteProperty(id);
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .message("Property deleted successfully")
                .data(null)
                .build());
    }
}
