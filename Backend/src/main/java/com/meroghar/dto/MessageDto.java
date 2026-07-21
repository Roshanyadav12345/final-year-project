package com.meroghar.dto;

import lombok.Data;
import java.time.LocalDateTime;

import java.util.UUID;

@Data
public class MessageDto {
    private UUID id;
    private UUID senderId;
    private String senderName;
    private UUID receiverId;
    private String receiverEmail;
    private UUID propertyId;
    private String content;
    private boolean isRead;
    private LocalDateTime createdAt;
}
