package com.meroghar.dto;

import com.meroghar.model.enums.AssignmentStatus;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class AssignmentResponseDto {
    private UUID id;
    private UUID propertyId;
    private String propertyTitle;
    private String propertyAddress;
    private String propertyImage;
    private String ownerName;
    private String ownerPhone;
    private UUID inspectorId;
    private String inspectorName;
    private AssignmentStatus status;
    private String report;
    private LocalDateTime assignedDate;
    private LocalDateTime completedDate;
}
