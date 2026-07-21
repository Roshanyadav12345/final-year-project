package com.meroghar.dto;

import com.meroghar.model.enums.PropertyStatus;
import com.meroghar.model.enums.PropertyType;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Data
@Builder
public class PropertyResponse {
    private UUID id;
    private OwnerDto owner;
    private String title;
    private String description;
    private PropertyType type;
    private BigDecimal price;
    private String address;
    private Double latitude;
    private Double longitude;
    private Integer bedrooms;
    private Integer bathrooms;
    private BigDecimal area;
    private List<String> amenities;
    private PropertyStatus status;
    private boolean vacantSoon;
    private LocalDate availableDate;
    private boolean isVerified;
    private LocalDateTime createdAt;
    private List<ImageDto> images;

    @Data
    @Builder
    public static class OwnerDto {
        private UUID id;
        private String name;
        private String phone;
        private boolean isVerified;
    }

    @Data
    @Builder
    public static class ImageDto {
        private UUID id;
        private String imageUrl;
        private boolean isPrimary;
    }
}
