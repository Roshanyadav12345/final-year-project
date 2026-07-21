package com.meroghar.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReviewDto {
    private UUID id;
    private UUID propertyId;
    private UUID tenantId;
    private String tenantName;
    private Integer rating;
    private String comment;
    private LocalDateTime createdAt;
}
