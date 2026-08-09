package com.meroghar.repository;

import com.meroghar.model.Property;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface PropertyRepository extends JpaRepository<Property, UUID>, JpaSpecificationExecutor<Property> {
    @Query("SELECT COUNT(p) FROM Property p WHERE p.type = :type")
    long countByType(@Param("type") com.meroghar.model.enums.PropertyType type);
    
    java.util.List<Property> findByOwnerId(UUID ownerId);

    java.util.List<Property> findByIsVerifiedFalseOrderByCreatedAtDesc();
}
