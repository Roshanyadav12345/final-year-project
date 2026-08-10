package com.meroghar.service;

import com.meroghar.dto.BookingRequestDto;
import com.meroghar.dto.BookingResponse;
import com.meroghar.model.Booking;
import com.meroghar.model.Property;
import com.meroghar.model.User;
import com.meroghar.model.enums.BookingStatus;
import com.meroghar.model.enums.PropertyStatus;
import com.meroghar.repository.BookingRepository;
import com.meroghar.repository.PropertyRepository;
import com.meroghar.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository bookingRepository;
    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public BookingResponse requestBooking(BookingRequestDto request, String tenantEmail) {
        User tenant = userRepository.findByEmail(tenantEmail)
                .orElseThrow(() -> new RuntimeException("Tenant not found"));

        Property property = propertyRepository.findById(request.getPropertyId())
                .orElseThrow(() -> new RuntimeException("Property not found"));

        if (property.getStatus() == PropertyStatus.BOOKED) {
            throw new RuntimeException("Property is already booked");
        }

        if (property.getOwner().getId().equals(tenant.getId())) {
            throw new RuntimeException("You cannot book your own property");
        }

        boolean alreadyRequested = bookingRepository.findByTenantEmail(tenantEmail).stream()
                .anyMatch(b -> b.getProperty().getId().equals(property.getId())
                        && (b.getStatus() == BookingStatus.PENDING || b.getStatus() == BookingStatus.CONFIRMED));
        if (alreadyRequested) {
            throw new RuntimeException("You already have an active request for this property");
        }

        Booking booking = Booking.builder()
                .tenant(tenant)
                .property(property)
                .status(BookingStatus.PENDING)
                .message(request.getMessage())
                .requestedDate(request.getRequestedDate())
                .build();

        Booking savedBooking = bookingRepository.save(booking);

        notificationService.sendNotification(
                property.getOwner(),
                "BOOKING_REQUEST",
                "New Booking Request",
                "You have a new booking request for " + property.getTitle() + " from " + tenant.getName()
        );

        return mapToResponse(savedBooking);
    }

    public List<BookingResponse> getMyBookings(String tenantEmail) {
        return bookingRepository.findByTenantEmail(tenantEmail).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public BookingResponse getBookingById(UUID id, String userEmail) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found"));
        
        // Ensure user is either tenant or owner
        boolean isTenant = booking.getTenant().getEmail().equals(userEmail);
        boolean isOwner = booking.getProperty().getOwner().getEmail().equals(userEmail);
        
        if (!isTenant && !isOwner) {
            throw new RuntimeException("Unauthorized access to booking");
        }
        
        return mapToResponse(booking);
    }

    public List<BookingResponse> getOwnerBookings(String ownerEmail) {
        return bookingRepository.findByPropertyOwnerEmail(ownerEmail).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public BookingResponse confirmBooking(UUID bookingId, String ownerEmail) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (!booking.getProperty().getOwner().getEmail().equals(ownerEmail)) {
            throw new RuntimeException("Unauthorized");
        }

        requirePending(booking, "confirmed");

        booking.setStatus(BookingStatus.CONFIRMED);
        booking.setConfirmedDate(LocalDate.now());
        // The rent clock starts when the deposit is paid, not when the owner
        // clicks confirm - see PaymentService.settlePayment.
        booking.getProperty().setStatus(PropertyStatus.BOOKED);
        
        propertyRepository.save(booking.getProperty());
        Booking updatedBooking = bookingRepository.save(booking);

        declineCompetingRequests(booking);

        notificationService.sendNotification(
                booking.getTenant(),
                "BOOKING_CONFIRMED",
                "Booking Confirmed!",
                "Your booking request for " + booking.getProperty().getTitle() + " has been confirmed by the owner."
        );

        return mapToResponse(updatedBooking);
    }

    public BookingResponse declineBooking(UUID bookingId, String ownerEmail) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (!booking.getProperty().getOwner().getEmail().equals(ownerEmail)) {
            throw new RuntimeException("Unauthorized");
        }

        requirePending(booking, "declined");

        booking.setStatus(BookingStatus.DECLINED);
        Booking updatedBooking = bookingRepository.save(booking);

        notificationService.sendNotification(
                booking.getTenant(),
                "BOOKING_DECLINED",
                "Booking Declined",
                "Your booking request for " + booking.getProperty().getTitle() + " has been declined by the owner."
        );

        return mapToResponse(updatedBooking);
    }

    public BookingResponse cancelBooking(UUID bookingId, String tenantEmail) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (!booking.getTenant().getEmail().equals(tenantEmail)) {
            throw new RuntimeException("Unauthorized");
        }

        if (booking.getStatus() == BookingStatus.CANCELLED || booking.getStatus() == BookingStatus.DECLINED) {
            throw new RuntimeException("This booking is already " + booking.getStatus().name().toLowerCase());
        }

        if (booking.getStatus() == BookingStatus.CONFIRMED) {
            // Un-book property if cancelled after confirmation
            booking.getProperty().setStatus(PropertyStatus.AVAILABLE);
            propertyRepository.save(booking.getProperty());
        }

        booking.setStatus(BookingStatus.CANCELLED);
        Booking updatedBooking = bookingRepository.save(booking);

        notificationService.sendNotification(
                booking.getProperty().getOwner(),
                "BOOKING_CANCELLED",
                "Booking Cancelled",
                "The booking request for " + booking.getProperty().getTitle() + " has been cancelled by the tenant."
        );

        return mapToResponse(updatedBooking);
    }

    /**
     * Ends an active tenancy: the property goes back on the market and the
     * booking becomes history instead of sitting CONFIRMED forever. Either side
     * can do it - the owner when the tenant leaves, the tenant when they move out.
     */
    public BookingResponse endTenancy(UUID bookingId, String userEmail) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        boolean isTenant = booking.getTenant().getEmail().equals(userEmail);
        boolean isOwner = booking.getProperty().getOwner().getEmail().equals(userEmail);
        if (!isTenant && !isOwner) {
            throw new RuntimeException("Unauthorized");
        }

        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new RuntimeException("Only an active tenancy can be ended");
        }

        booking.setStatus(BookingStatus.ENDED);
        booking.setLeaseEndedDate(LocalDate.now());
        booking.setNextRentDueDate(null);
        bookingRepository.save(booking);

        Property property = booking.getProperty();
        property.setStatus(PropertyStatus.AVAILABLE);
        property.setVacantSoon(false);
        property.setAvailableDate(null);
        propertyRepository.save(property);

        User otherParty = isTenant ? property.getOwner() : booking.getTenant();
        notificationService.sendNotification(
                otherParty,
                "TENANCY_ENDED",
                "Tenancy Ended",
                "The tenancy for " + property.getTitle() + " has been marked as ended."
                        + (isTenant ? " The tenant has moved out." : "")
        );

        return mapToResponse(booking);
    }

    private void requirePending(Booking booking, String action) {
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new RuntimeException("Only pending requests can be " + action
                    + ". This one is already " + booking.getStatus().name().toLowerCase() + ".");
        }
    }

    /**
     * Once a request is confirmed the property is off the market, so every other
     * pending request for it is declined instead of being left to go stale.
     */
    private void declineCompetingRequests(Booking confirmed) {
        List<Booking> rivals = bookingRepository.findByPropertyIdAndStatus(
                confirmed.getProperty().getId(), BookingStatus.PENDING);

        for (Booking rival : rivals) {
            if (rival.getId().equals(confirmed.getId())) continue;

            rival.setStatus(BookingStatus.DECLINED);
            bookingRepository.save(rival);

            notificationService.sendNotification(
                    rival.getTenant(),
                    "BOOKING_DECLINED",
                    "Booking Declined",
                    confirmed.getProperty().getTitle() + " has been rented to another tenant."
            );
        }
    }

    private BookingResponse mapToResponse(Booking booking) {
        return BookingResponse.builder()
                .id(booking.getId())
                .status(booking.getStatus())
                .message(booking.getMessage())
                .requestedDate(booking.getRequestedDate())
                .confirmedDate(booking.getConfirmedDate())
                .leaseEndedDate(booking.getLeaseEndedDate())
                .nextRentDueDate(booking.getNextRentDueDate())
                .createdAt(booking.getCreatedAt())
                .property(BookingResponse.PropertyDto.builder()
                        .id(booking.getProperty().getId())
                        .title(booking.getProperty().getTitle())
                        .address(booking.getProperty().getAddress())
                        .price(booking.getProperty().getPrice().doubleValue())
                        .owner(BookingResponse.UserDto.builder()
                                .id(booking.getProperty().getOwner().getId())
                                .name(booking.getProperty().getOwner().getName())
                                .email(booking.getProperty().getOwner().getEmail())
                                .phone(booking.getProperty().getOwner().getPhone())
                                .build())
                        .build())
                .tenant(BookingResponse.UserDto.builder()
                        .id(booking.getTenant().getId())
                        .name(booking.getTenant().getName())
                        .email(booking.getTenant().getEmail())
                        .phone(booking.getTenant().getPhone())
                        .build())
                .build();
    }
}
