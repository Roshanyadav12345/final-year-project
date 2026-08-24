package com.meroghar.service;

import com.meroghar.model.Notification;
import com.meroghar.model.User;
import com.meroghar.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import com.meroghar.dto.NotificationResponseDto;
import java.util.concurrent.CompletableFuture;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final EmailService emailService;
    private final SimpMessagingTemplate messagingTemplate;

    public void sendNotification(User user, String type, String title, String message) {
        // Save to DB
        Notification notification = Notification.builder()
                .user(user)
                .type(type)
                .title(title)
                .message(message)
                .isRead(false)
                .build();
        notificationRepository.save(notification);

        // Extract email to avoid accessing Hibernate entity in async thread
        String userEmail = user.getEmail();
        // Send Email asynchronously so it doesn't block the API response
        CompletableFuture.runAsync(() -> {
            try {
                emailService.sendSimpleEmail(userEmail, title, message);
            } catch (Exception e) {
                // Log error but don't fail transaction
                System.err.println("Failed to send email to " + userEmail + ": " + e.getMessage());
            }
        });

        // Push real-time notification via WebSocket
        try {
            NotificationResponseDto dto = NotificationResponseDto.builder()
                    .id(notification.getId())
                    .type(notification.getType())
                    .title(notification.getTitle())
                    .message(notification.getMessage())
                    .isRead(notification.isRead())
                    .createdAt(notification.getCreatedAt())
                    .build();
            messagingTemplate.convertAndSendToUser(
                    user.getEmail(),
                    "/queue/notifications",
                    dto
            );
        } catch (Exception e) {
            System.err.println("Failed to push WebSocket notification: " + e.getMessage());
        }
    }
}
