package com.meroghar.repository;

import com.meroghar.model.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;
import com.meroghar.model.enums.BookingStatus;

@Repository
public interface BookingRepository extends JpaRepository<Booking, UUID> {
    List<Booking> findByStatus(BookingStatus status);
    List<Booking> findByTenantEmail(String email);
    List<Booking> findByPropertyOwnerEmail(String email);
    List<Booking> findByStatusAndNextRentDueDateBetween(BookingStatus status, java.time.LocalDate start, java.time.LocalDate end);

    @Query("SELECT COUNT(b) FROM Booking b WHERE b.status = :status")
    long countByStatus(@Param("status") BookingStatus status);

    boolean existsByTenantIdAndPropertyIdAndStatusIn(UUID tenantId, UUID propertyId, List<BookingStatus> statuses);
    
    boolean existsByPropertyIdAndStatusIn(UUID propertyId, List<BookingStatus> statuses);

    List<Booking> findByPropertyIdAndStatus(UUID propertyId, BookingStatus status);
}
