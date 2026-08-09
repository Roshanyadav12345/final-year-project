package com.meroghar.controller;

import com.meroghar.model.Booking;
import com.meroghar.model.Property;
import com.meroghar.model.Review;
import com.meroghar.model.User;
import com.meroghar.model.enums.BookingStatus;
import com.meroghar.repository.BookingRepository;
import com.meroghar.repository.PropertyRepository;
import com.meroghar.repository.ReviewRepository;
import com.meroghar.repository.UserRepository;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewRepository reviewRepository;
    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;

    @PostMapping
    @PreAuthorize("hasRole('TENANT')")
    public ResponseEntity<?> addReview(@RequestBody ReviewRequest request, Authentication authentication) {
        User tenant = userRepository.findByEmail(authentication.getName()).orElseThrow();
        Property property = propertyRepository.findById(request.getPropertyId()).orElseThrow();

        // Check if tenant has already reviewed
        if (reviewRepository.existsByPropertyIdAndTenantId(property.getId(), tenant.getId())) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "You have already reviewed this property."));
        }

        // FOR PRESENTATION PURPOSES: Allow any tenant to leave a review without booking first.
        // boolean hasApprovedBooking = bookingRepository.findByTenantEmail(tenant.getEmail()).stream()
        //         .anyMatch(b -> b.getProperty().getId().equals(property.getId()) && b.getStatus() == BookingStatus.CONFIRMED);

        // if (!hasApprovedBooking) {
        //     return ResponseEntity.badRequest().body(Map.of("success", false, "message", "You can only review properties you have rented."));
        // }

        Review review = Review.builder()
                .property(property)
                .tenant(tenant)
                .rating(request.getRating())
                .comment(request.getComment())
                .build();

        reviewRepository.save(review);
        return ResponseEntity.ok(Map.of("success", true, "message", "Review posted successfully!"));
    }

    @GetMapping("/property/{propertyId}")
    public ResponseEntity<?> getPropertyReviews(@PathVariable UUID propertyId) {
        List<Review> reviews = reviewRepository.findByPropertyIdOrderByCreatedAtDesc(propertyId);
        
        List<Map<String, Object>> response = reviews.stream().map(r -> {
            Map<String, Object> map = new java.util.HashMap<>();
            map.put("id", r.getId());
            map.put("tenantName", r.getTenant().getName());
            map.put("rating", r.getRating());
            map.put("comment", r.getComment());
            map.put("createdAt", r.getCreatedAt());
            return map;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(Map.of("success", true, "data", response));
    }
}

@Data
class ReviewRequest {
    private UUID propertyId;
    private Integer rating;
    private String comment;
}
