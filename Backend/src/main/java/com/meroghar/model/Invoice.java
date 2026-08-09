package com.meroghar.model;

import com.meroghar.model.enums.InvoiceStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "invoices")
public class Invoice {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id", nullable = false)
    private Booking booking;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tenant_id", nullable = false)
    private User tenant;

    @Column(nullable = false)
    private BigDecimal amount; // This acts as the Total Amount

    @Column(nullable = false, columnDefinition = "DECIMAL(19,2) DEFAULT 0.0")
    @Builder.Default
    private BigDecimal rentAmount = BigDecimal.ZERO;

    @Column(nullable = false, columnDefinition = "DECIMAL(19,2) DEFAULT 0.0")
    @Builder.Default
    private BigDecimal electricity = BigDecimal.ZERO;

    @Column(nullable = false, columnDefinition = "DECIMAL(19,2) DEFAULT 0.0")
    @Builder.Default
    private BigDecimal water = BigDecimal.ZERO;

    @Column(nullable = false, columnDefinition = "DECIMAL(19,2) DEFAULT 0.0")
    @Builder.Default
    private BigDecimal internet = BigDecimal.ZERO;

    @Column(nullable = false, columnDefinition = "DECIMAL(19,2) DEFAULT 0.0")
    @Builder.Default
    private BigDecimal others = BigDecimal.ZERO;

    @Column(nullable = false)
    private LocalDate dueDate;

    @Column(nullable = false)
    private String billingMonth; // e.g. "August 2026"

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private InvoiceStatus status = InvoiceStatus.PENDING;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
