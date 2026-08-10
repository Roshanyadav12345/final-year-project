package com.meroghar.repository;

import com.meroghar.model.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.meroghar.model.enums.PaymentStatus;
import com.meroghar.model.enums.PaymentType;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.UUID;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, UUID> {
    
    @Query("SELECT SUM(p.commissionFee) FROM Payment p WHERE p.status = :status")
    BigDecimal sumCommissionFeeByStatus(@Param("status") PaymentStatus status);

    boolean existsByBookingIdAndTypeAndStatus(UUID bookingId, PaymentType type, PaymentStatus status);

    boolean existsByBookingIdAndTypeAndRentMonthAndStatus(UUID bookingId, PaymentType type, String rentMonth, PaymentStatus status);

    java.util.Optional<Payment> findByTransactionId(String transactionId);
}
