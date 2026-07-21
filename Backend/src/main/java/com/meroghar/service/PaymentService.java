package com.meroghar.service;

import com.meroghar.dto.PaymentRequestDto;
import com.meroghar.dto.PaymentResponseDto;
import com.meroghar.model.Booking;
import com.meroghar.model.Payment;
import com.meroghar.model.User;
import com.meroghar.model.enums.BookingStatus;
import com.meroghar.model.enums.PaymentGateway;
import com.meroghar.model.enums.PaymentStatus;
import com.meroghar.repository.BookingRepository;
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
    private final NotificationService notificationService;

    @Value("${esewa.merchant_code}")
    private String esewaMerchantCode;

    @Value("${esewa.secret_key}")
    private String esewaSecretKey;

    @Value("${khalti.secret_key}")
    private String khaltiSecretKey;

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
            // Mocking Khalti Initiate API
            String khaltiUrl = initiateKhaltiPayment(payment.getId().toString(), amount, transactionUuid, booking.getProperty().getTitle());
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

    private String initiateKhaltiPayment(String paymentId, BigDecimal amount, String transactionUuid, String propertyName) {
        // Mocking the call, normally use RestTemplate
        // Convert amount to Paisa for Khalti
        // BigDecimal amountInPaisa = amount.multiply(new BigDecimal("100"));
        return "https://test-pay.khalti.com/?pid=" + paymentId;
    }

    public void verifyEsewa(String transactionUuid, String status) {
        Payment payment = paymentRepository.findAll().stream()
                .filter(p -> p.getTransactionId().equals(transactionUuid))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Payment not found"));

        if (payment.getStatus() != PaymentStatus.PENDING) {
            throw new RuntimeException("Payment already processed");
        }

        if ("SUCCESS".equalsIgnoreCase(status)) {
            payment.setStatus(PaymentStatus.SUCCESS);
            payment.setPaidAt(LocalDateTime.now());
            paymentRepository.save(payment);

            notificationService.sendNotification(payment.getTenant(), "PAYMENT_SUCCESS", "Payment Successful", "Your payment via eSewa was successful.");
            notificationService.sendNotification(payment.getOwner(), "PAYMENT_RECEIVED", "Payment Received", "You received a payment via eSewa.");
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

        // Ideally call Khalti Lookup API here. Assuming valid for now.
        payment.setStatus(PaymentStatus.SUCCESS);
        payment.setPaidAt(LocalDateTime.now());
        payment.setTransactionId(transactionId); // Replace UUID with Khalti Transaction ID
        paymentRepository.save(payment);

        notificationService.sendNotification(payment.getTenant(), "PAYMENT_SUCCESS", "Payment Successful", "Your payment via Khalti was successful.");
        notificationService.sendNotification(payment.getOwner(), "PAYMENT_RECEIVED", "Payment Received", "You received a payment via Khalti.");
    }

    public List<PaymentResponseDto> getPaymentHistory(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return paymentRepository.findAll().stream()
                .filter(p -> p.getTenant().getId().equals(user.getId()) || p.getOwner().getId().equals(user.getId()))
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public Map<String, Object> getOwnerSummary(String ownerEmail) {
        List<Payment> payments = paymentRepository.findAll().stream()
                .filter(p -> p.getOwner().getEmail().equals(ownerEmail) && p.getStatus() == PaymentStatus.SUCCESS)
                .collect(Collectors.toList());

        BigDecimal totalEarnings = payments.stream()
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> summary = new HashMap<>();
        summary.put("totalEarnings", totalEarnings);
        summary.put("totalTransactions", payments.size());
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
                .build();
    }
}
