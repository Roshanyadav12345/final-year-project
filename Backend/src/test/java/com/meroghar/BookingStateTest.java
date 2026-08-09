package com.meroghar;

import com.meroghar.model.Booking;
import com.meroghar.model.Property;
import com.meroghar.model.User;
import com.meroghar.model.enums.BookingStatus;
import com.meroghar.model.enums.PropertyStatus;
import com.meroghar.repository.BookingRepository;
import com.meroghar.repository.PropertyRepository;
import com.meroghar.repository.UserRepository;
import com.meroghar.service.BookingService;
import com.meroghar.service.NotificationService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Guards the booking transitions: a request that is no longer pending must not be
 * confirmable, and confirming one request must clear the rival requests.
 */
class BookingStateTest {

    private BookingRepository bookingRepository;
    private PropertyRepository propertyRepository;
    private BookingService bookingService;

    private User owner;
    private Property property;

    @BeforeEach
    void setUp() {
        bookingRepository = mock(BookingRepository.class);
        propertyRepository = mock(PropertyRepository.class);
        UserRepository userRepository = mock(UserRepository.class);
        NotificationService notificationService = mock(NotificationService.class);

        bookingService = new BookingService(bookingRepository, propertyRepository, userRepository, notificationService);

        owner = User.builder().id(UUID.randomUUID()).name("Owner").email("owner@test.com").build();
        property = Property.builder()
                .id(UUID.randomUUID())
                .title("Test Flat")
                .price(new java.math.BigDecimal("15000"))
                .owner(owner)
                .status(PropertyStatus.AVAILABLE)
                .build();
    }

    private Booking booking(BookingStatus status) {
        return Booking.builder()
                .id(UUID.randomUUID())
                .tenant(User.builder().id(UUID.randomUUID()).name("Tenant").email("tenant@test.com").build())
                .property(property)
                .status(status)
                .build();
    }

    @Test
    void confirmingACancelledBookingIsRejectedAndLeavesThePropertyAvailable() {
        Booking cancelled = booking(BookingStatus.CANCELLED);
        when(bookingRepository.findById(cancelled.getId())).thenReturn(Optional.of(cancelled));

        assertThrows(RuntimeException.class,
                () -> bookingService.confirmBooking(cancelled.getId(), owner.getEmail()));

        assertEquals(PropertyStatus.AVAILABLE, property.getStatus());
        assertEquals(BookingStatus.CANCELLED, cancelled.getStatus());
        verify(bookingRepository, never()).save(any());
    }

    @Test
    void confirmingABookingDeclinesTheOtherPendingRequestsForThatProperty() {
        Booking accepted = booking(BookingStatus.PENDING);
        Booking rival = booking(BookingStatus.PENDING);

        when(bookingRepository.findById(accepted.getId())).thenReturn(Optional.of(accepted));
        when(bookingRepository.save(any(Booking.class))).thenAnswer(call -> call.getArgument(0));
        when(bookingRepository.findByPropertyIdAndStatus(property.getId(), BookingStatus.PENDING))
                .thenReturn(List.of(accepted, rival));

        bookingService.confirmBooking(accepted.getId(), owner.getEmail());

        assertEquals(BookingStatus.CONFIRMED, accepted.getStatus());
        assertEquals(BookingStatus.DECLINED, rival.getStatus());
        assertEquals(PropertyStatus.BOOKED, property.getStatus());
        verify(propertyRepository).save(property);
    }

    @Test
    void confirmingDoesNotStartTheRentClockBeforeTheDepositIsPaid() {
        Booking pending = booking(BookingStatus.PENDING);
        when(bookingRepository.findById(pending.getId())).thenReturn(Optional.of(pending));
        when(bookingRepository.save(any(Booking.class))).thenAnswer(call -> call.getArgument(0));
        when(bookingRepository.findByPropertyIdAndStatus(property.getId(), BookingStatus.PENDING))
                .thenReturn(List.of(pending));

        bookingService.confirmBooking(pending.getId(), owner.getEmail());

        // MyBookingsPage keys the "Pay Deposit" button off this staying null.
        assertEquals(null, pending.getNextRentDueDate());
    }
}
