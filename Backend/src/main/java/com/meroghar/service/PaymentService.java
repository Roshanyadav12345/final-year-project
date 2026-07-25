package com.meroghar.service;

import com.meroghar.dto.PaymentRequestDto;
import com.meroghar.dto.PaymentResponseDto;
import com.meroghar.model.Booking;
import com.meroghar.model.Payment;
import com.meroghar.model.User;
import com.meroghar.model.enums.BookingStatus;
import com.meroghar.model.enums.PaymentGateway;
import com.meroghar.model.enums.PaymentStatus;
import com.meroghar.model.enums.PaymentType;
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
        payload.put("return_url", "http://localhost:5175/payment/success");
        payload.put("website_url", "http://localhost:5175");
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
        return "http://localhost:5175/payment/failed";
    }

    public void verifyEsewa(String transactionUuid, String status) {
        Payment payment = paymentRepository.findAll().stream()
                .filter(p -> p.getTransactionId().equals(transactionUuid))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Payment not found"));

        if (payment.getStatus() != PaymentStatus.PENDING) {
            throw new RuntimeException("Payment already processed");
        }

        if ("SUCCESS".equalsIgnoreCase(status) || "COMPLETE".equalsIgnoreCase(status)) {
            payment.setStatus(PaymentStatus.SUCCESS);
            payment.setPaidAt(LocalDateTime.now());
            
            Booking booking = payment.getBooking();
            if (payment.getType() == PaymentType.DEPOSIT) {
                booking.setNextRentDueDate(LocalDateTime.now().toLocalDate().plusMonths(1));
                bookingRepository.save(booking);
            } else if (payment.getType() == PaymentType.RENT) {
                if (booking.getNextRentDueDate() != null) {
                    booking.setNextRentDueDate(booking.getNextRentDueDate().plusMonths(1));
                } else {
                    booking.setNextRentDueDate(LocalDateTime.now().toLocalDate().plusMonths(1));
                }
                bookingRepository.save(booking);
            }
            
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
        
        if (payment.getType() == PaymentType.RENT) {
            Booking booking = payment.getBooking();
            if (booking.getNextRentDueDate() != null) {
                booking.setNextRentDueDate(booking.getNextRentDueDate().plusMonths(1));
            } else {
                booking.setNextRentDueDate(LocalDateTime.now().toLocalDate().plusMonths(1));
            }
            bookingRepository.save(booking);
        }
        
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
