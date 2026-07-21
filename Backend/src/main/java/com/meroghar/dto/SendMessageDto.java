package com.meroghar.dto;

import lombok.Data;

import java.util.UUID;

@Data
public class SendMessageDto {
    private UUID receiverId;
    private UUID propertyId;
    private String content;
}
