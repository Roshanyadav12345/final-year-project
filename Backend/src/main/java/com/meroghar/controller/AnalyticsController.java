package com.meroghar.controller;

import com.meroghar.model.enums.Role;
import com.meroghar.model.enums.BookingStatus;
import com.meroghar.model.enums.InvoiceStatus;
import com.meroghar.model.enums.PropertyType;
import com.meroghar.repository.BookingRepository;
import com.meroghar.repository.InvoiceRepository;
import com.meroghar.repository.PaymentRepository;
import com.meroghar.repository.PropertyRepository;
import com.meroghar.repository.UserRepository;
import com.meroghar.model.enums.PaymentStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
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
    private final PaymentRepository paymentRepository;

    @GetMapping("/admin-dashboard")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<?> getAdminAnalytics() {
        long totalUsers = userRepository.count();
        long totalTenants = userRepository.countByRole(Role.TENANT);
        long totalOwners = userRepository.countByRole(Role.OWNER);
        
        long totalProperties = propertyRepository.count();
        long activeBookings = bookingRepository.countByStatus(BookingStatus.CONFIRMED);

        // Calculate total rent processed (sum of PAID invoices)
        BigDecimal totalRevenue = invoiceRepository.sumAmountByStatus(InvoiceStatus.PAID);
        if (totalRevenue == null) totalRevenue = BigDecimal.ZERO;

        // Calculate total platform commission
        BigDecimal totalCommission = paymentRepository.sumCommissionFeeByStatus(PaymentStatus.SUCCESS);
        if (totalCommission == null) totalCommission = BigDecimal.ZERO;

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
                "totalCommission", totalCommission,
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

    @GetMapping("/export/csv")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<String> exportCsv() {
        long totalUsers = userRepository.count();
        long totalProperties = propertyRepository.count();
        long activeBookings = bookingRepository.countByStatus(BookingStatus.CONFIRMED);
        
        BigDecimal totalCommission = paymentRepository.sumCommissionFeeByStatus(PaymentStatus.SUCCESS);
        if (totalCommission == null) totalCommission = BigDecimal.ZERO;

        StringBuilder csv = new StringBuilder();
        csv.append("Metric,Value\n");
        csv.append("Total Users,").append(totalUsers).append("\n");
        csv.append("Total Properties,").append(totalProperties).append("\n");
        csv.append("Active Bookings,").append(activeBookings).append("\n");
        csv.append("Platform Revenue (Rs.),").append(totalCommission).append("\n");

        HttpHeaders headers = new HttpHeaders();
        headers.add(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=meroghar_analytics.csv");
        headers.add(HttpHeaders.CONTENT_TYPE, "text/csv; charset=UTF-8");

        return ResponseEntity.ok()
                .headers(headers)
                .body(csv.toString());
    }
}
