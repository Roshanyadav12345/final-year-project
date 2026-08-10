package com.meroghar.dto;

import com.meroghar.model.enums.ComplaintStatus;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class ComplaintResponseDto {
    private UUID id;
    private String propertyTitle;
    private String tenantName;
    private String title;
    private String description;
    private ComplaintStatus status;
    private String ownerResponse;
    private String imageUrl;
    private String ownerImageUrl;
    private LocalDateTime createdAt;
    private LocalDateTime resolvedAt;
}
