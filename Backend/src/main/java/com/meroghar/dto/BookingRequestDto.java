package com.meroghar.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;
import java.util.UUID;

@Data
public class BookingRequestDto {
    @NotNull(message = "Property ID is required")
    private UUID propertyId;

    private String message;

    @NotNull(message = "Requested Date is required")
    private LocalDate requestedDate;
}
