package com.meroghar.controller;

import com.meroghar.dto.ApiResponse;
import com.meroghar.dto.BookingRequestDto;
import com.meroghar.dto.BookingResponse;
import com.meroghar.service.BookingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;

    @PostMapping
    @PreAuthorize("hasRole('TENANT')")
    public ResponseEntity<ApiResponse<BookingResponse>> requestBooking(
            @Valid @RequestBody BookingRequestDto request,
            Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.<BookingResponse>builder()
                .success(true)
                .message("Booking requested successfully")
                .data(bookingService.requestBooking(request, authentication.getName()))
                .build());
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('TENANT')")
    public ResponseEntity<ApiResponse<List<BookingResponse>>> getMyBookings(Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.<List<BookingResponse>>builder()
                .success(true)
                .message("Bookings retrieved successfully")
                .data(bookingService.getMyBookings(authentication.getName()))
                .build());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('TENANT') or hasRole('OWNER')")
    public ResponseEntity<ApiResponse<BookingResponse>> getBookingById(
            @PathVariable UUID id,
            Authentication authentication) {
        // Simplified approach: try to find it in the user's bookings
        // (In a real app, BookingService should have a getBookingById that checks ownership)
        return ResponseEntity.ok(ApiResponse.<BookingResponse>builder()
                .success(true)
                .message("Booking retrieved successfully")
                .data(bookingService.getBookingById(id, authentication.getName()))
                .build());
    }

    @GetMapping("/owner")
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<ApiResponse<List<BookingResponse>>> getOwnerBookings(Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.<List<BookingResponse>>builder()
                .success(true)
                .message("Booking requests retrieved successfully")
                .data(bookingService.getOwnerBookings(authentication.getName()))
                .build());
    }

    @PatchMapping("/{id}/confirm")
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<ApiResponse<BookingResponse>> confirmBooking(
            @PathVariable UUID id,
            Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.<BookingResponse>builder()
                .success(true)
                .message("Booking confirmed")
                .data(bookingService.confirmBooking(id, authentication.getName()))
                .build());
    }

    @PatchMapping("/{id}/decline")
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<ApiResponse<BookingResponse>> declineBooking(
            @PathVariable UUID id,
            Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.<BookingResponse>builder()
                .success(true)
                .message("Booking declined")
                .data(bookingService.declineBooking(id, authentication.getName()))
                .build());
    }

    @PatchMapping("/{id}/end")
    @PreAuthorize("hasAnyRole('TENANT', 'OWNER')")
    public ResponseEntity<ApiResponse<BookingResponse>> endTenancy(
            @PathVariable UUID id,
            Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.<BookingResponse>builder()
                .success(true)
                .message("Tenancy ended")
                .data(bookingService.endTenancy(id, authentication.getName()))
                .build());
    }

    @PatchMapping("/{id}/cancel")
    @PreAuthorize("hasRole('TENANT')")
    public ResponseEntity<ApiResponse<BookingResponse>> cancelBooking(
            @PathVariable UUID id,
            Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.<BookingResponse>builder()
                .success(true)
                .message("Booking cancelled")
                .data(bookingService.cancelBooking(id, authentication.getName()))
                .build());
    }
}
