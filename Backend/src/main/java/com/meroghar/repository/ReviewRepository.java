package com.meroghar.repository;

import com.meroghar.model.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ReviewRepository extends JpaRepository<Review, UUID> {
    List<Review> findByPropertyIdOrderByCreatedAtDesc(UUID propertyId);
    boolean existsByPropertyIdAndTenantId(UUID propertyId, UUID tenantId);
}
