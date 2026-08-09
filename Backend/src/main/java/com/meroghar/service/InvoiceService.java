package com.meroghar.service;

import com.meroghar.model.Booking;
import com.meroghar.model.Invoice;
import com.meroghar.model.enums.BookingStatus;
import com.meroghar.model.enums.InvoiceStatus;
import com.meroghar.repository.BookingRepository;
import com.meroghar.repository.InvoiceRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final BookingRepository bookingRepository;

    // Run at 00:00 on the 1st of every month
    @Scheduled(cron = "0 0 0 1 * ?")
    @Transactional
    public void generateMonthlyInvoices() {
        log.info("Starting automated monthly invoice generation...");
        List<Booking> activeBookings = bookingRepository.findByStatus(BookingStatus.CONFIRMED);
        
        LocalDate today = LocalDate.now();
        String billingMonth = today.format(DateTimeFormatter.ofPattern("MMMM yyyy"));
        LocalDate dueDate = today.plusDays(7); // Due in 7 days
        
        int generatedCount = 0;
        
        for (Booking booking : activeBookings) {
            // Check if invoice already exists for this month to avoid duplicates
            boolean exists = invoiceRepository.existsByBookingIdAndBillingMonth(booking.getId(), billingMonth);
            
            if (!exists) {
                BigDecimal baseAmount = booking.getProperty().getPrice();
                BigDecimal commissionFee = baseAmount.multiply(new BigDecimal("0.02"));
                BigDecimal totalAmount = baseAmount.add(commissionFee);

                Invoice invoice = Invoice.builder()
                        .booking(booking)
                        .tenant(booking.getTenant())
                        .rentAmount(totalAmount)
                        .electricity(BigDecimal.ZERO)
                        .water(BigDecimal.ZERO)
                        .internet(BigDecimal.ZERO)
                        .others(BigDecimal.ZERO)
                        .amount(totalAmount)
                        .dueDate(dueDate)
                        .billingMonth(billingMonth)
                        .status(InvoiceStatus.PENDING)
                        .build();
                        
                invoiceRepository.save(invoice);
                generatedCount++;
                log.info("Generated invoice for booking {} - Amount: {}", booking.getId(), invoice.getAmount());
            }
        }
        
        log.info("Automated invoice generation completed. Total new invoices: {}", generatedCount);
    }
}
