package com.meroghar.service;

import com.meroghar.model.Booking;
import com.meroghar.model.enums.BookingStatus;
import com.meroghar.repository.BookingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RentSchedulerService {

    private final BookingRepository bookingRepository;
    private final NotificationService notificationService;
    private final EmailService emailService;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    // Runs every day at 8:00 AM
    // For testing/demonstration, you could change cron to "0 * * * * ?" to run every minute
    @Scheduled(cron = "0 0 8 * * ?")
    public void sendRentReminders() {
        LocalDate today = LocalDate.now();
        LocalDate fiveDaysFromNow = today.plusDays(5);

        // Find all CONFIRMED bookings where rent is due in the next 5 days
        List<Booking> upcomingRents = bookingRepository.findByStatusAndNextRentDueDateBetween(
                BookingStatus.CONFIRMED, today, fiveDaysFromNow);

        int sent = 0;
        for (Booking booking : upcomingRents) {
            // One reminder per rent cycle, not one per day of the 5-day window.
            LocalDate windowOpened = booking.getNextRentDueDate().minusDays(5);
            LocalDate lastSent = booking.getLastRentReminderSent();
            if (lastSent != null && !lastSent.isBefore(windowOpened)) {
                continue;
            }

            String propertyName = booking.getProperty().getTitle();
            String tenantName = booking.getTenant().getName();
            String tenantEmail = booking.getTenant().getEmail();
            String amount = booking.getProperty().getPrice().stripTrailingZeros().toPlainString();
            LocalDate dueDate = booking.getNextRentDueDate();

            // In-App Notification
            notificationService.sendNotification(
                    booking.getTenant(),
                    "RENT_REMINDER",
                    "Rent Due Soon",
                    "Your rent of Rs. " + amount + " for " + propertyName + " is due on " + dueDate + ". Please pay on time."
            );

            // Email Notification
            String emailSubject = "Action Required: Rent Due for " + propertyName;
            String emailBody = "Dear " + tenantName + ",\n\n" +
                    "This is a friendly reminder that your upcoming rent of Rs. " + amount + 
                    " for " + propertyName + " is due on " + dueDate + ".\n\n" +
                    "Please log in to Mero Ghar (" + frontendUrl + ") to complete your payment securely via eSewa or Khalti.\n\n" +
                    "Thank you,\nThe Mero Ghar Team";

            booking.setLastRentReminderSent(today);
            bookingRepository.save(booking);
            sent++;

            try {
                emailService.sendSimpleEmail(tenantEmail, emailSubject, emailBody);
            } catch (Exception e) {
                // Log failure but continue processing other bookings
                System.err.println("Failed to send rent reminder email to " + tenantEmail + ": " + e.getMessage());
            }
        }
        System.out.println("RentSchedulerService: Sent " + sent + " rent reminders.");
    }
}
