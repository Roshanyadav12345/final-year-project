package com.meroghar.controller;

import com.meroghar.dto.ApiResponse;
import com.meroghar.model.User;
import com.meroghar.service.AdminService;
import com.meroghar.config.DataSeeder;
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
    private final DataSeeder dataSeeder;

    @PostMapping("/seed-database")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Object>> seedDatabase() {
        dataSeeder.seedDummyData();
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .message("Database seeded successfully with dummy data.")
                .data(null)
                .build());
    }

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

    @GetMapping("/properties")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getAllProperties() {
        List<Map<String, Object>> properties = adminService.getAllProperties().stream()
                .map(p -> {
                    Map<String, Object> map = new java.util.HashMap<>();
                    map.put("id", p.getId());
                    map.put("title", p.getTitle());
                    map.put("address", p.getAddress());
                    map.put("isVerified", p.isVerified());
                    return map;
                })
                .collect(Collectors.toList());

        return ResponseEntity.ok(ApiResponse.<List<Map<String, Object>>>builder()
                .success(true)
                .message("Properties retrieved successfully")
                .data(properties)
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

    @PatchMapping("/properties/{id}/verify")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Object>> togglePropertyVerification(
            @PathVariable UUID id,
            @RequestBody Map<String, Boolean> payload) {
        
        boolean isVerified = payload.get("isVerified");
        adminService.togglePropertyVerification(id, isVerified);
        
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .message(isVerified ? "Property verified successfully" : "Property unverified successfully")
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
