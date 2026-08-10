package com.meroghar.controller;

import com.meroghar.model.Booking;
import com.meroghar.model.Notice;
import com.meroghar.model.User;
import com.meroghar.repository.BookingRepository;
import com.meroghar.repository.NoticeRepository;
import com.meroghar.repository.UserRepository;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/notices")
@RequiredArgsConstructor
public class NoticeController {

    private final NoticeRepository noticeRepository;
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;

    @PostMapping
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<?> createNotice(@RequestBody NoticeRequest request, Authentication authentication) {
        User owner = userRepository.findByEmail(authentication.getName()).orElseThrow();
        
        Notice notice = Notice.builder()
                .owner(owner)
                .title(request.getTitle())
                .message(request.getMessage())
                .build();
                
        if (request.getTargetTenantId() != null) {
            User targetTenant = userRepository.findById(request.getTargetTenantId())
                    .orElseThrow(() -> new RuntimeException("Tenant not found"));
            notice.setTargetTenant(targetTenant);
        }
                
        noticeRepository.save(notice);
        return ResponseEntity.ok(Map.of("success", true, "message", "Notice posted successfully"));
    }

    @GetMapping("/owner")
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<?> getOwnerNotices(Authentication authentication) {
        List<Notice> notices = noticeRepository.findByOwnerEmailOrderByCreatedAtDesc(authentication.getName());
        
        List<Map<String, Object>> response = notices.stream().map(n -> {
            Map<String, Object> map = new java.util.HashMap<>();
            map.put("id", n.getId());
            map.put("title", n.getTitle());
            map.put("message", n.getMessage());
            map.put("createdAt", n.getCreatedAt());
            if (n.getTargetTenant() != null) {
                map.put("targetTenantId", n.getTargetTenant().getId());
                map.put("targetTenantName", n.getTargetTenant().getName());
            } else {
                map.put("targetTenantId", null);
                map.put("targetTenantName", "All Tenants");
            }
            return map;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(Map.of("success", true, "data", response));
    }

    @GetMapping("/tenant")
    @PreAuthorize("hasRole('TENANT')")
    public ResponseEntity<?> getTenantNotices(Authentication authentication) {
        User currentTenant = userRepository.findByEmail(authentication.getName()).orElseThrow();
        
        // Find all bookings for this tenant
        List<Booking> bookings = bookingRepository.findByTenantEmail(authentication.getName());
        
        // Extract unique owner IDs
        Set<UUID> ownerIds = bookings.stream()
                .map(b -> b.getProperty().getOwner().getId())
                .collect(Collectors.toSet());
                
        // Fetch notices from these owners
        List<Notice> notices = noticeRepository.findAll().stream()
                .filter(n -> ownerIds.contains(n.getOwner().getId()))
                .filter(n -> n.getTargetTenant() == null || n.getTargetTenant().getId().equals(currentTenant.getId()))
                .sorted((n1, n2) -> n2.getCreatedAt().compareTo(n1.getCreatedAt()))
                .collect(Collectors.toList());
                
        List<Map<String, Object>> response = notices.stream().map(n -> {
            Map<String, Object> map = new java.util.HashMap<>();
            map.put("id", n.getId());
            map.put("title", n.getTitle());
            map.put("message", n.getMessage());
            map.put("ownerName", n.getOwner().getName());
            map.put("createdAt", n.getCreatedAt());
            return map;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(Map.of("success", true, "data", response));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<?> deleteNotice(@PathVariable UUID id, Authentication authentication) {
        Notice notice = noticeRepository.findById(id).orElseThrow();
        if (!notice.getOwner().getEmail().equals(authentication.getName())) {
            return ResponseEntity.status(403).body(Map.of("success", false, "message", "Unauthorized"));
        }
        noticeRepository.delete(notice);
        return ResponseEntity.ok(Map.of("success", true, "message", "Notice deleted"));
    }
}

@Data
class NoticeRequest {
    private String title;
    private String message;
    private UUID targetTenantId;
}
