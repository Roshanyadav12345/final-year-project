package com.meroghar.dto;

import com.meroghar.model.enums.PaymentGateway;
import com.meroghar.model.enums.PaymentStatus;
import com.meroghar.model.enums.PaymentType;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class PaymentResponseDto {
    private UUID id;
    private UUID bookingId;
    private String propertyTitle;
    private String tenantName;
    private BigDecimal amount;
    private BigDecimal platformFee;
    private BigDecimal ownerPayout;
    private String note;
    private PaymentType type;
    private PaymentGateway gateway;
    private PaymentStatus status;
    private String transactionId;
    private LocalDateTime paidAt;
}
