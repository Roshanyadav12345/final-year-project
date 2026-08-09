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
}
