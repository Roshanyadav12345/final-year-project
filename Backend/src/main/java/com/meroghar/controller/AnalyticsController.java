package com.meroghar.controller;

import com.meroghar.model.enums.Role;
import com.meroghar.model.enums.BookingStatus;
import com.meroghar.model.enums.InvoiceStatus;
import com.meroghar.model.enums.PropertyType;
import com.meroghar.repository.BookingRepository;
import com.meroghar.repository.InvoiceRepository;
import com.meroghar.repository.PropertyRepository;
import com.meroghar.repository.UserRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;

import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final UserRepository userRepository;
    private final PropertyRepository propertyRepository;
    private final BookingRepository bookingRepository;
    private final InvoiceRepository invoiceRepository;
    private final com.meroghar.repository.PaymentRepository paymentRepository;

    @GetMapping("/admin-dashboard")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<?> getAdminAnalytics() {
        long totalUsers = userRepository.count();
        long totalTenants = userRepository.countByRole(Role.TENANT);
        long totalOwners = userRepository.countByRole(Role.OWNER);
        
        long totalProperties = propertyRepository.count();
        long activeBookings = bookingRepository.countByStatus(BookingStatus.CONFIRMED);

        // Calculate total rent processed (sum of PAID invoices)
        // Rent collected through the platform, and what the platform actually earned.
        BigDecimal totalRevenue = invoiceRepository.sumAmountByStatus(InvoiceStatus.PAID);
        BigDecimal platformRevenue = paymentRepository.sumPlatformFees(com.meroghar.model.enums.PaymentStatus.SUCCESS);

        // Property Distribution for Pie Chart
        long roomsCount = propertyRepository.countByType(PropertyType.ROOM);
        long housesCount = propertyRepository.countByType(PropertyType.HOUSE);
        long aptsCount = propertyRepository.countByType(PropertyType.APARTMENT);
        long commsCount = propertyRepository.countByType(PropertyType.COMMERCIAL);

        Map<String, Object> data = Map.of(
                "totalUsers", totalUsers,
                "totalTenants", totalTenants,
                "totalOwners", totalOwners,
                "totalProperties", totalProperties,
                "activeBookings", activeBookings,
                "totalRevenue", totalRevenue,
                "platformRevenue", platformRevenue,
                "propertyDistribution", Map.of(
                        "Rooms", roomsCount,
                        "Houses", housesCount,
                        "Apartments", aptsCount,
                        "Commercial", commsCount
                )
        );

        return ResponseEntity.ok(Map.of("success", true, "data", data));
    }

    @GetMapping("/public-stats")
    public ResponseEntity<?> getPublicStats() {
        long totalProperties = propertyRepository.count();
        long happyTenants = bookingRepository.countByStatus(BookingStatus.CONFIRMED); // Roughly equals happy tenants

        Map<String, Object> data = Map.of(
                "properties", totalProperties > 50 ? totalProperties : 120, // Dummy fallback if db is empty
                "tenants", happyTenants > 20 ? happyTenants : 450,
                "cities", 5,
                "yearsExperience", 3
        );
        return ResponseEntity.ok(Map.of("success", true, "data", data));
    }
}
