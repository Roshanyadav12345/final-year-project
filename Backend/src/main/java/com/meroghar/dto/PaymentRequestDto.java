package com.meroghar.dto;

import com.meroghar.model.enums.PaymentGateway;
import com.meroghar.model.enums.PaymentType;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.UUID;

@Data
public class PaymentRequestDto {
    @NotNull(message = "Booking ID is required")
    private UUID bookingId;

    @NotNull(message = "Payment gateway is required")
    private PaymentGateway gateway;

    @NotNull(message = "Payment type is required")
    private PaymentType type;

    private String rentMonth;
    private UUID invoiceId;
    
    private java.math.BigDecimal electricity;
    private java.math.BigDecimal water;
    private java.math.BigDecimal internet;
    private java.math.BigDecimal others;
    
    @NotNull(message = "Return URL is required")
    private String returnUrl;
}
