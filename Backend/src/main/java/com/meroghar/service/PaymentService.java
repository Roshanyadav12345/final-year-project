package com.meroghar.service;

import com.meroghar.dto.PaymentRequestDto;
import com.meroghar.dto.PaymentResponseDto;
import com.meroghar.model.Booking;
import com.meroghar.model.Payment;
import com.meroghar.model.User;
import com.meroghar.model.enums.BookingStatus;
import com.meroghar.model.enums.PaymentGateway;
import com.meroghar.model.enums.PaymentStatus;
import com.meroghar.model.enums.InvoiceStatus;
import com.meroghar.model.enums.PaymentType;
import com.meroghar.repository.BookingRepository;
import com.meroghar.repository.InvoiceRepository;
import com.meroghar.repository.PaymentRepository;
import com.meroghar.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final InvoiceRepository invoiceRepository;
    private final NotificationService notificationService;

    @Value("${esewa.merchant_code}")
    private String esewaMerchantCode;

    @Value("${esewa.secret_key}")
    private String esewaSecretKey;

    @Value("${khalti.secret_key}")
    private String khaltiSecretKey;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    /** What the platform keeps from each tenant payment, as a percentage. */
    @Value("${app.commission-percent}")
    private BigDecimal commissionPercent;

    public Map<String, Object> initiatePayment(PaymentRequestDto request, String tenantEmail) {
        User tenant = userRepository.findByEmail(tenantEmail)
                .orElseThrow(() -> new RuntimeException("Tenant not found"));

        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (!booking.getTenant().getEmail().equals(tenantEmail)) {
            throw new RuntimeException("Unauthorized");
        }

        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new RuntimeException("Can only pay for CONFIRMED bookings");
        }

        BigDecimal amount = booking.getProperty().getPrice();
        if ("DEPOSIT".equals(request.getType().name())) {
            amount = amount.multiply(new BigDecimal("2"));
        }
        
        // eSewa EPAYTEST Sandbox usually rejects amounts over 100,000 and sometimes acts up.
        // For testing, we cap or override the amount to 100 if it's EPAYTEST.
        if (request.getGateway() == PaymentGateway.ESEWA && "EPAYTEST".equals(esewaMerchantCode)) {
            amount = new BigDecimal("100");
        }

        // Format to plain string to avoid scientific notation or trailing zeros mismatch with frontend
        String amountStr = amount.stripTrailingZeros().toPlainString();
        String transactionUuid = UUID.randomUUID().toString();

        Payment payment = Payment.builder()
                .booking(booking)
                .tenant(tenant)
                .owner(booking.getProperty().getOwner())
                .amount(amount)
                .type(request.getType())
                .gateway(request.getGateway())
                .status(PaymentStatus.PENDING)
                .transactionId(transactionUuid)
                .build();
        
        paymentRepository.save(payment);

        Map<String, Object> response = new HashMap<>();
        response.put("paymentId", payment.getId());
        response.put("amount", amount);
        response.put("transactionUuid", transactionUuid);

        if (request.getGateway() == PaymentGateway.ESEWA) {
            String signature = generateEsewaSignature(amountStr, transactionUuid);
            response.put("signature", signature);
            response.put("merchantCode", esewaMerchantCode);
            // Send exactly what was signed to frontend
            response.put("amount", amountStr); 
            // In a real app, return full HTML form or fields for React to submit
        } else if (request.getGateway() == PaymentGateway.KHALTI) {
            String khaltiUrl = initiateKhaltiPayment(payment.getId().toString(), amount, transactionUuid, booking.getProperty().getTitle(), tenant);
            response.put("khaltiUrl", khaltiUrl);
        }

        return response;
    }

    private String generateEsewaSignature(String amount, String transactionUuid) {
        try {
            String message = "total_amount=" + amount + ",transaction_uuid=" + transactionUuid + ",product_code=" + esewaMerchantCode;
            Mac sha256_HMAC = Mac.getInstance("HmacSHA256");
            SecretKeySpec secret_key = new SecretKeySpec(esewaSecretKey.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            sha256_HMAC.init(secret_key);
            byte[] hash = sha256_HMAC.doFinal(message.getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(hash);
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate eSewa signature", e);
        }
    }

    private String initiateKhaltiPayment(String paymentId, BigDecimal amount, String transactionUuid, String propertyName, User tenant) {
        RestTemplate restTemplate = new RestTemplate();
        HttpHeaders headers = new HttpHeaders();
        headers.set("Authorization", "Key " + khaltiSecretKey);
        headers.setContentType(MediaType.APPLICATION_JSON);

        // Khalti requires amount in paisa (multiply by 100)
        BigDecimal amountInPaisa = amount.multiply(new BigDecimal("100"));
        long paisaLong = amountInPaisa.longValue();
        if (paisaLong > 1000000) { // Keep under 10k Rs for sandbox test
            paisaLong = 100000; // 1000 Rs
        }

        Map<String, Object> payload = new HashMap<>();
        payload.put("return_url", frontendUrl + "/payment/success");
        payload.put("website_url", frontendUrl);
        payload.put("amount", paisaLong);
        payload.put("purchase_order_id", paymentId);
        payload.put("purchase_order_name", propertyName);

        Map<String, String> customerInfo = new HashMap<>();
        customerInfo.put("name", tenant.getName());
        customerInfo.put("email", tenant.getEmail());
        customerInfo.put("phone", tenant.getPhone() != null ? tenant.getPhone() : "9800000000");
        payload.put("customer_info", customerInfo);

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(payload, headers);
        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(
                    "https://a.khalti.com/api/v2/epayment/initiate/", request, Map.class);
            if (response.getBody() != null && response.getBody().containsKey("payment_url")) {
                return (String) response.getBody().get("payment_url");
            }
        } catch (Exception e) {
            throw new RuntimeException("Failed to initiate Khalti payment: " + e.getMessage());
        }
        return frontendUrl + "/payment/failed";
    }

    public void verifyEsewa(String transactionUuid, String status) {
        Payment payment = paymentRepository.findByTransactionId(transactionUuid)
                .orElseThrow(() -> new RuntimeException("Payment not found"));

        if (payment.getStatus() != PaymentStatus.PENDING) {
            throw new RuntimeException("Payment already processed");
        }

        if ("SUCCESS".equalsIgnoreCase(status) || "COMPLETE".equalsIgnoreCase(status)) {
            settlePayment(payment, "eSewa");
        } else {
            payment.setStatus(PaymentStatus.FAILED);
            paymentRepository.save(payment);
        }
    }

    public void verifyKhalti(String pidx, String transactionId, String amount, String paymentIdStr) {
        UUID paymentId = UUID.fromString(paymentIdStr);
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new RuntimeException("Payment not found"));

        if (payment.getStatus() != PaymentStatus.PENDING) {
            throw new RuntimeException("Payment already processed");
        }

        // ponytail: gateway callback is trusted as-is; call the Khalti lookup API here
        // (GET /epayment/lookup/ with pidx) once the security pass lands.
        payment.setTransactionId(transactionId); // Replace UUID with Khalti Transaction ID
        settlePayment(payment, "Khalti");
    }

    /**
     * Marks a pending payment as successful and applies its side effects:
     * advances the rent schedule and settles the matching invoice.
     * Shared by every gateway so the rules cannot drift between them.
     */
    private void settlePayment(Payment payment, String gatewayName) {
        payment.setStatus(PaymentStatus.SUCCESS);
        payment.setPaidAt(LocalDateTime.now());

        // The platform earns on rent only - a deposit is the tenant's money held
        // for the owner, not revenue.
        BigDecimal fee = payment.getType() == PaymentType.RENT
                ? payment.getAmount().multiply(commissionPercent).divide(new BigDecimal("100"), 2, java.math.RoundingMode.HALF_UP)
                : BigDecimal.ZERO;
        payment.setPlatformFee(fee);
        payment.setOwnerPayout(payment.getAmount().subtract(fee));
        paymentRepository.save(payment);

        Booking booking = payment.getBooking();
        LocalDate today = LocalDate.now();

        if (payment.getType() == PaymentType.DEPOSIT) {
            // The deposit does not buy a rent period, so only seed the schedule
            // when the booking has none yet.
            if (booking.getNextRentDueDate() == null) {
                booking.setNextRentDueDate(today.plusMonths(1));
                bookingRepository.save(booking);
            }
        } else if (payment.getType() == PaymentType.RENT) {
            LocalDate current = booking.getNextRentDueDate() != null ? booking.getNextRentDueDate() : today;
            booking.setNextRentDueDate(current.plusMonths(1));
            bookingRepository.save(booking);
            settleOldestOpenInvoice(payment);
        }

        notificationService.sendNotification(payment.getTenant(), "PAYMENT_SUCCESS", "Payment Successful",
                "Your payment via " + gatewayName + " was successful.");
        notificationService.sendNotification(payment.getOwner(), "PAYMENT_RECEIVED", "Payment Received",
                "You received a payment via " + gatewayName + ".");
    }

    private void settleOldestOpenInvoice(Payment payment) {
        Booking booking = payment.getBooking();

        java.util.Optional<com.meroghar.model.Invoice> open = invoiceRepository
                .findByBookingIdAndStatusNotOrderByDueDateAsc(booking.getId(), InvoiceStatus.PAID)
                .stream()
                .findFirst();

        // Rent can be paid before the monthly scheduler has raised an invoice, so
        // record one here instead of leaving the payment off the invoice ledger.
        com.meroghar.model.Invoice invoice = open.orElseGet(() -> com.meroghar.model.Invoice.builder()
                .booking(booking)
                .tenant(booking.getTenant())
                .amount(payment.getAmount())
                .dueDate(LocalDate.now())
                .billingMonth(LocalDate.now().format(java.time.format.DateTimeFormatter.ofPattern("MMMM yyyy")))
                .status(InvoiceStatus.PENDING)
                .build());

        invoice.setStatus(InvoiceStatus.PAID);
        invoiceRepository.save(invoice);
    }

    /**
     * Records the owner returning a deposit at the end of a tenancy. The money
     * moves outside the app, so this is the ledger entry that makes the return
     * (and any deduction) visible to both sides.
     */
    public PaymentResponseDto refundDeposit(UUID bookingId, BigDecimal amount, String reason, String ownerEmail) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (!booking.getProperty().getOwner().getEmail().equals(ownerEmail)) {
            throw new RuntimeException("Unauthorized");
        }

        BigDecimal depositPaid = paymentRepository
                .findByBookingIdAndTypeAndStatus(bookingId, PaymentType.DEPOSIT, PaymentStatus.SUCCESS)
                .stream()
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        if (depositPaid.signum() == 0) {
            throw new RuntimeException("No deposit was paid for this booking");
        }

        BigDecimal alreadyRefunded = paymentRepository
                .findByBookingIdAndTypeAndStatus(bookingId, PaymentType.DEPOSIT_REFUND, PaymentStatus.SUCCESS)
                .stream()
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal refundable = depositPaid.subtract(alreadyRefunded);
        if (amount == null || amount.signum() <= 0 || amount.compareTo(refundable) > 0) {
            throw new RuntimeException("Refund must be between 1 and " + refundable.toPlainString());
        }

        Payment refund = Payment.builder()
                .booking(booking)
                .tenant(booking.getTenant())
                .owner(booking.getProperty().getOwner())
                .amount(amount)
                .platformFee(BigDecimal.ZERO)
                .ownerPayout(BigDecimal.ZERO)
                .type(PaymentType.DEPOSIT_REFUND)
                .gateway(PaymentGateway.ESEWA)
                .status(PaymentStatus.SUCCESS)
                .transactionId("REFUND-" + UUID.randomUUID())
                .paidAt(LocalDateTime.now())
                .note(reason)
                .build();
        paymentRepository.save(refund);

        BigDecimal withheld = refundable.subtract(amount);
        notificationService.sendNotification(booking.getTenant(), "DEPOSIT_REFUND", "Deposit Returned",
                "Rs. " + amount.toPlainString() + " of your deposit for " + booking.getProperty().getTitle()
                        + " has been returned."
                        + (withheld.signum() > 0 ? " Withheld: Rs. " + withheld.toPlainString() + " - " + reason : ""));

        return mapToResponse(refund);
    }

    public List<PaymentResponseDto> getPaymentHistory(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return paymentRepository.findByTenantIdOrOwnerIdOrderByPaidAtDesc(user.getId(), user.getId()).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public Map<String, Object> getOwnerSummary(String ownerEmail) {
        List<Payment> payments = paymentRepository.findByOwnerEmailAndStatus(ownerEmail, PaymentStatus.SUCCESS);

        // A returned deposit is money going back out, so it reduces the total
        // rather than counting as another collection.
        BigDecimal gross = payments.stream()
                .filter(p -> p.getType() != PaymentType.DEPOSIT_REFUND)
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal refunded = payments.stream()
                .filter(p -> p.getType() == PaymentType.DEPOSIT_REFUND)
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal fees = payments.stream()
                .map(p -> p.getPlatformFee() != null ? p.getPlatformFee() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> summary = new HashMap<>();
        summary.put("grossCollected", gross);
        summary.put("platformFees", fees);
        summary.put("depositsReturned", refunded);
        // Kept as totalEarnings so existing screens keep working - it is now net.
        summary.put("totalEarnings", gross.subtract(fees).subtract(refunded));
        summary.put("commissionPercent", commissionPercent);
        summary.put("totalTransactions", (int) payments.stream()
                .filter(p -> p.getType() != PaymentType.DEPOSIT_REFUND).count());
        return summary;
    }

    private PaymentResponseDto mapToResponse(Payment payment) {
        return PaymentResponseDto.builder()
                .id(payment.getId())
                .bookingId(payment.getBooking().getId())
                .propertyTitle(payment.getBooking().getProperty().getTitle())
                .tenantName(payment.getTenant().getName())
                .amount(payment.getAmount())
                .type(payment.getType())
                .gateway(payment.getGateway())
                .status(payment.getStatus())
                .transactionId(payment.getTransactionId())
                .paidAt(payment.getPaidAt())
                .platformFee(payment.getPlatformFee())
                .ownerPayout(payment.getOwnerPayout())
                .note(payment.getNote())
                .build();
    }
}
