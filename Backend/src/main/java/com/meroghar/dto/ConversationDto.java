package com.meroghar.dto;

import lombok.Data;
import java.time.LocalDateTime;

import java.util.UUID;

@Data
public class ConversationDto {
    private UUID propertyId;
    private String propertyTitle;
    private String propertyImage;
    private UUID otherUserId;
    private String otherUserName;
    private String lastMessage;
    private LocalDateTime lastMessageTime;
    private int unreadCount;
}
