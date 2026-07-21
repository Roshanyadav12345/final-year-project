package com.meroghar.dto;

import com.meroghar.model.enums.TourStatus;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;

import java.util.UUID;

@Data
public class TourRequestDto {
    private UUID id;
    private UUID tenantId;
    private String tenantName;
    private UUID ownerId;
    private String ownerName;
    private UUID propertyId;
    private String propertyTitle;
    private LocalDate scheduledDate;
    private String scheduledTime;
    private TourStatus status;
    private LocalDateTime createdAt;
}
