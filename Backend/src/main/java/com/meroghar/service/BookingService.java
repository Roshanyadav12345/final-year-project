package com.meroghar.service;

import com.meroghar.dto.BookingRequestDto;
import com.meroghar.dto.BookingResponse;
import com.meroghar.model.Booking;
import com.meroghar.model.Property;
import com.meroghar.model.User;
import com.meroghar.model.enums.BookingStatus;
import com.meroghar.model.enums.PropertyStatus;
import com.meroghar.model.enums.PaymentStatus;
import com.meroghar.model.enums.PaymentType;
import com.meroghar.repository.BookingRepository;
import com.meroghar.repository.PropertyRepository;
import com.meroghar.repository.UserRepository;
import com.meroghar.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class BookingService {

    private final BookingRepository bookingRepository;
    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final PaymentRepository paymentRepository;

    public BookingResponse requestBooking(BookingRequestDto request, String tenantEmail) {
        User tenant = userRepository.findByEmail(tenantEmail)
                .orElseThrow(() -> new RuntimeException("Tenant not found"));

        Property property = propertyRepository.findById(request.getPropertyId())
                .orElseThrow(() -> new RuntimeException("Property not found"));

        if (property.getStatus() == PropertyStatus.BOOKED) {
            throw new RuntimeException("Property is already booked");
        }

        boolean alreadyBookedByThisUser = bookingRepository.existsByTenantIdAndPropertyIdAndStatusIn(
                tenant.getId(), property.getId(), List.of(BookingStatus.PENDING, BookingStatus.CONFIRMED));
        
        if (alreadyBookedByThisUser) {
            throw new RuntimeException("You have already requested to book this property");
        }

        Booking booking = Booking.builder()
                .tenant(tenant)
                .property(property)
                .status(BookingStatus.PENDING)
                .message(request.getMessage())
                .requestedDate(request.getRequestedDate())
                .build();

        Booking savedBooking = bookingRepository.save(booking);

        if (property.getOwner() != null) {
            notificationService.sendNotification(
                    property.getOwner(),
                    "BOOKING_REQUEST",
                    "New Booking Request",
                    "You have a new booking request for " + property.getTitle() + " from " + tenant.getName()
            );
        }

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

        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new RuntimeException("Booking is not in PENDING state");
        }

        booking.setStatus(BookingStatus.CONFIRMED);
        booking.setConfirmedDate(LocalDate.now());
        booking.getProperty().setStatus(PropertyStatus.BOOKED);
        
        propertyRepository.save(booking.getProperty());
        Booking updatedBooking = bookingRepository.save(booking);

        if (booking.getTenant() != null) {
            notificationService.sendNotification(
                    booking.getTenant(),
                    "BOOKING_CONFIRMED",
                    "Booking Confirmed!",
                    "Your booking request for " + booking.getProperty().getTitle() + " has been confirmed by the owner."
            );
        }

        List<Booking> otherPendingBookings = bookingRepository.findByPropertyIdAndStatus(booking.getProperty().getId(), BookingStatus.PENDING);
        for (Booking otherBooking : otherPendingBookings) {
            if (!otherBooking.getId().equals(booking.getId())) {
                otherBooking.setStatus(BookingStatus.DECLINED);
                bookingRepository.save(otherBooking);
                if (otherBooking.getTenant() != null) {
                    notificationService.sendNotification(
                            otherBooking.getTenant(),
                            "BOOKING_DECLINED",
                            "Booking Declined",
                            "Your booking request for " + booking.getProperty().getTitle() + " was declined because the property has been booked by someone else."
                    );
                }
            }
        }

        return mapToResponse(updatedBooking);
    }

    public BookingResponse declineBooking(UUID bookingId, String ownerEmail) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (!booking.getProperty().getOwner().getEmail().equals(ownerEmail)) {
            throw new RuntimeException("Unauthorized");
        }

        booking.setStatus(BookingStatus.DECLINED);
        Booking updatedBooking = bookingRepository.save(booking);

        if (booking.getTenant() != null) {
            notificationService.sendNotification(
                    booking.getTenant(),
                    "BOOKING_DECLINED",
                    "Booking Declined",
                    "Your booking request for " + booking.getProperty().getTitle() + " has been declined by the owner."
            );
        }

        return mapToResponse(updatedBooking);
    }

    public BookingResponse cancelBooking(UUID bookingId, String tenantEmail) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (!booking.getTenant().getEmail().equals(tenantEmail)) {
            throw new RuntimeException("Unauthorized");
        }

        if (booking.getStatus() == BookingStatus.CONFIRMED) {
            // Un-book property if cancelled after confirmation
            booking.getProperty().setStatus(PropertyStatus.AVAILABLE);
            propertyRepository.save(booking.getProperty());
        }

        booking.setStatus(BookingStatus.CANCELLED);
        Booking updatedBooking = bookingRepository.save(booking);

        if (booking.getProperty().getOwner() != null) {
            notificationService.sendNotification(
                    booking.getProperty().getOwner(),
                    "BOOKING_CANCELLED",
                    "Booking Cancelled",
                    "The booking request for " + booking.getProperty().getTitle() + " has been cancelled by the tenant."
            );
        }

        return mapToResponse(updatedBooking);
    }

    private BookingResponse mapToResponse(Booking booking) {
        boolean isDepositPaid = paymentRepository.existsByBookingIdAndTypeAndStatus(
            booking.getId(), PaymentType.DEPOSIT, PaymentStatus.SUCCESS
        );

        return BookingResponse.builder()
                .id(booking.getId())
                .status(booking.getStatus())
                .message(booking.getMessage())
                .requestedDate(booking.getRequestedDate())
                .confirmedDate(booking.getConfirmedDate())
                .nextRentDueDate(booking.getNextRentDueDate())
                .createdAt(booking.getCreatedAt())
                .depositPaid(isDepositPaid)
                .property(BookingResponse.PropertyDto.builder()
                        .id(booking.getProperty().getId())
                        .title(booking.getProperty().getTitle())
                        .address(booking.getProperty().getAddress())
                        .price(booking.getProperty().getPrice() != null ? booking.getProperty().getPrice().doubleValue() : 0.0)
                        .owner(booking.getProperty().getOwner() != null ? BookingResponse.UserDto.builder()
                                .id(booking.getProperty().getOwner().getId())
                                .name(booking.getProperty().getOwner().getName())
                                .email(booking.getProperty().getOwner().getEmail())
                                .phone(booking.getProperty().getOwner().getPhone())
                                .build() : BookingResponse.UserDto.builder().name("Unknown Owner").build())
                        .build())
                .tenant(booking.getTenant() != null ? BookingResponse.UserDto.builder()
                        .id(booking.getTenant().getId())
                        .name(booking.getTenant().getName())
                        .email(booking.getTenant().getEmail())
                        .phone(booking.getTenant().getPhone())
                        .build() : BookingResponse.UserDto.builder().name("Unknown Tenant").build())
                .build();
    }
}
