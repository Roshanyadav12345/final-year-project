package com.meroghar.repository;

import com.meroghar.model.TourRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface TourRequestRepository extends JpaRepository<TourRequest, UUID> {
    List<TourRequest> findByTenantIdOrderByCreatedAtDesc(UUID tenantId);
    List<TourRequest> findByOwnerIdOrderByCreatedAtDesc(UUID ownerId);
    List<TourRequest> findByPropertyIdOrderByCreatedAtDesc(UUID propertyId);
}
