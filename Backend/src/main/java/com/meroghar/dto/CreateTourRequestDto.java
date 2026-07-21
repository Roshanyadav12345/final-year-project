package com.meroghar.dto;

import lombok.Data;
import java.time.LocalDate;

import java.util.UUID;

@Data
public class CreateTourRequestDto {
    private UUID propertyId;
    private LocalDate scheduledDate;
    private String scheduledTime;
}
