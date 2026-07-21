package com.meroghar.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.UUID;

@Data
public class AssignmentRequestDto {
    @NotNull(message = "Property ID is required")
    private UUID propertyId;

    @NotNull(message = "Inspector ID is required")
    private UUID inspectorId;
}
