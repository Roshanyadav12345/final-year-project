package com.meroghar.dto;

import com.meroghar.model.enums.BookingStatus;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class BookingResponse {
    private UUID id;
    private PropertyDto property;
    private UserDto tenant;
    private BookingStatus status;
    private String message;
    private LocalDate requestedDate;
    private LocalDate confirmedDate;
    private LocalDate leaseEndedDate;
    private LocalDate nextRentDueDate;
    private LocalDateTime createdAt;

    @Data
    @Builder
    public static class PropertyDto {
        private UUID id;
        private String title;
        private String address;
        private Double price;
        private UserDto owner;
    }

    @Data
    @Builder
    public static class UserDto {
        private UUID id;
        private String name;
        private String email;
        private String phone;
    }
}
