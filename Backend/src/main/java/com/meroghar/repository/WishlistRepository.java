package com.meroghar.repository;

import com.meroghar.model.Wishlist;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface WishlistRepository extends JpaRepository<Wishlist, UUID> {
    List<Wishlist> findByUserEmailOrderByCreatedAtDesc(String email);
    Optional<Wishlist> findByUserEmailAndPropertyId(String email, UUID propertyId);
    boolean existsByUserEmailAndPropertyId(String email, UUID propertyId);
    void deleteByUserEmailAndPropertyId(String email, UUID propertyId);
}
