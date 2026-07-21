package com.meroghar.service;

import com.meroghar.model.Notification;
import com.meroghar.model.User;
import com.meroghar.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final EmailService emailService;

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

        // Send Email
        try {
            emailService.sendSimpleEmail(user.getEmail(), title, message);
        } catch (Exception e) {
            // Log error but don't fail transaction
            System.err.println("Failed to send email to " + user.getEmail() + ": " + e.getMessage());
        }
    }
}
