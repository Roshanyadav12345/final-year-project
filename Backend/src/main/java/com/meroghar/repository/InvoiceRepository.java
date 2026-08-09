package com.meroghar.repository;

import com.meroghar.model.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;

import java.util.List;
import java.util.UUID;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, UUID> {
    List<Invoice> findByTenantEmailOrderByDueDateDesc(String email);
    List<Invoice> findByBookingPropertyOwnerEmailOrderByDueDateDesc(String email);
    boolean existsByBookingIdAndBillingMonth(UUID bookingId, String billingMonth);

    List<Invoice> findByBookingIdAndStatusNotOrderByDueDateAsc(UUID bookingId, com.meroghar.model.enums.InvoiceStatus status);

    @Query("SELECT COALESCE(SUM(i.amount), 0) FROM Invoice i WHERE i.status = :status")
    BigDecimal sumAmountByStatus(@Param("status") com.meroghar.model.enums.InvoiceStatus status);
}
