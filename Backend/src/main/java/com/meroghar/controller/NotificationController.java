package com.meroghar.controller;

import com.meroghar.dto.ApiResponse;
import com.meroghar.dto.NotificationResponseDto;
import com.meroghar.model.Notification;
import com.meroghar.repository.NotificationRepository;
import com.meroghar.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<List<NotificationResponseDto>>> getMyNotifications(Authentication authentication) {
        String email = authentication.getName();
        List<NotificationResponseDto> notifications = notificationRepository.findAll().stream()
                .filter(n -> n.getUser().getEmail().equals(email))
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .map(this::mapToResponse)
                .collect(Collectors.toList());

        return ResponseEntity.ok(ApiResponse.<List<NotificationResponseDto>>builder()
                .success(true)
                .message("Notifications retrieved")
                .data(notifications)
                .build());
    }

    @PatchMapping("/{id}/read")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<Object>> markAsRead(
            @PathVariable UUID id,
            Authentication authentication) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification not found"));

        if (!notification.getUser().getEmail().equals(authentication.getName())) {
            throw new RuntimeException("Unauthorized");
        }

        notification.setRead(true);
        notificationRepository.save(notification);

        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .message("Notification marked as read")
                .data(null)
                .build());
    }

    @PatchMapping("/read-all")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<Object>> markAllAsRead(Authentication authentication) {
        List<Notification> unread = notificationRepository.findAll().stream()
                .filter(n -> n.getUser().getEmail().equals(authentication.getName()) && !n.isRead())
                .collect(Collectors.toList());

        unread.forEach(n -> n.setRead(true));
        notificationRepository.saveAll(unread);

        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .message("All notifications marked as read")
                .data(null)
                .build());
    }

    private NotificationResponseDto mapToResponse(Notification notification) {
        return NotificationResponseDto.builder()
                .id(notification.getId())
                .type(notification.getType())
                .title(notification.getTitle())
                .message(notification.getMessage())
                .isRead(notification.isRead())
                .createdAt(notification.getCreatedAt())
                .build();
    }
}
