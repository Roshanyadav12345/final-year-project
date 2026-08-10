package com.meroghar.repository;

import com.meroghar.model.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, UUID> {
    Optional<Payment> findByTransactionId(String transactionId);

    List<Payment> findByTenantIdOrOwnerIdOrderByPaidAtDesc(UUID tenantId, UUID ownerId);

    List<Payment> findByOwnerEmailAndStatus(String ownerEmail, com.meroghar.model.enums.PaymentStatus status);

    List<Payment> findByBookingIdAndTypeAndStatus(UUID bookingId,
                                                  com.meroghar.model.enums.PaymentType type,
                                                  com.meroghar.model.enums.PaymentStatus status);

    @org.springframework.data.jpa.repository.Query("SELECT COALESCE(SUM(p.platformFee), 0) FROM Payment p WHERE p.status = :status")
    java.math.BigDecimal sumPlatformFees(@org.springframework.data.repository.query.Param("status") com.meroghar.model.enums.PaymentStatus status);
}
