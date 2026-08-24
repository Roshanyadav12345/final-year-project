    package com.meroghar.service;

import com.meroghar.dto.PaymentRequestDto;
import com.meroghar.dto.PaymentResponseDto;
import com.meroghar.model.Booking;
import com.meroghar.model.Payment;
import com.meroghar.model.User;
import com.meroghar.model.Invoice;
import com.meroghar.model.Expense;
import com.meroghar.model.enums.BookingStatus;
import com.meroghar.model.enums.PaymentGateway;
import com.meroghar.model.enums.PaymentStatus;
import com.meroghar.model.enums.PaymentType;
import com.meroghar.model.enums.InvoiceStatus;
import com.meroghar.repository.BookingRepository;
import com.meroghar.repository.PaymentRepository;
import com.meroghar.repository.UserRepository;
import com.meroghar.repository.InvoiceRepository;
import com.meroghar.repository.ExpenseRepository;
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

import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final InvoiceRepository invoiceRepository;
    private final ExpenseRepository expenseRepository;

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

        Invoice invoice = null;
        BigDecimal baseAmount = booking.getProperty().getPrice();
        if ("DEPOSIT".equals(request.getType().name())) {
            baseAmount = baseAmount.multiply(new BigDecimal("2"));
        } else if ("RENT".equals(request.getType().name())) {
            if (request.getInvoiceId() != null) {
                invoice = invoiceRepository.findById(request.getInvoiceId())
                        .orElseThrow(() -> new RuntimeException("Invoice not found"));
                baseAmount = invoice.getAmount(); // Amount already includes rent + utilities (but not commission)
            }
            if (request.getRentMonth() == null || request.getRentMonth().trim().isEmpty()) {
                throw new RuntimeException("Rent month is required when paying rent");
            }
            boolean alreadyPaid = paymentRepository.existsByBookingIdAndTypeAndRentMonthAndStatus(
                    booking.getId(), request.getType(), request.getRentMonth(), PaymentStatus.SUCCESS
            );
            if (alreadyPaid) {
                throw new RuntimeException("Rent for " + request.getRentMonth() + " is already paid");
            }
            if (request.getElectricity() != null) baseAmount = baseAmount.add(request.getElectricity());
            if (request.getWater() != null) baseAmount = baseAmount.add(request.getWater());
            if (request.getInternet() != null) baseAmount = baseAmount.add(request.getInternet());
            if (request.getOthers() != null) baseAmount = baseAmount.add(request.getOthers());
        }
        
        BigDecimal commissionFee = baseAmount.multiply(new BigDecimal("0.02"));
        BigDecimal amount = baseAmount.add(commissionFee);
        
        // Format to plain string to avoid scientific notation or trailing zeros mismatch with frontend
        String amountStr = amount.stripTrailingZeros().toPlainString();
        String transactionUuid = UUID.randomUUID().toString();

        Payment payment = Payment.builder()
                .booking(booking)
                .tenant(tenant)
                .owner(booking.getProperty().getOwner())
                .invoice(invoice)
                .amount(amount)
                .commissionFee(commissionFee)
                .type(request.getType())
                .rentMonth(request.getRentMonth())
                .electricity(request.getElectricity() != null ? request.getElectricity() : BigDecimal.ZERO)
                .water(request.getWater() != null ? request.getWater() : BigDecimal.ZERO)
                .internet(request.getInternet() != null ? request.getInternet() : BigDecimal.ZERO)
                .others(request.getOthers() != null ? request.getOthers() : BigDecimal.ZERO)
                .gateway(request.getGateway())
                .status(PaymentStatus.PENDING)
                .transactionId(transactionUuid)
                .build();
        
        paymentRepository.save(payment);

        Map<String, Object> response = new HashMap<>();
        response.put("paymentId", payment.getId());
        response.put("amount", amount);
        response.put("baseAmount", amount.subtract(commissionFee));
        response.put("commissionFee", commissionFee);
        response.put("transactionUuid", transactionUuid);

        if (request.getGateway() == PaymentGateway.ESEWA) {
            String signature = generateEsewaSignature(amountStr, transactionUuid);
            response.put("signature", signature);
            response.put("merchantCode", esewaMerchantCode);
            // Send exactly what was signed to frontend
            response.put("amount", amountStr); 
            // In a real app, return full HTML form or fields for React to submit
        } else if (request.getGateway() == PaymentGateway.KHALTI) {
            String khaltiUrl = initiateKhaltiPayment(payment.getId().toString(), amount, transactionUuid, booking.getProperty().getTitle(), tenant, request.getReturnUrl());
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

    private String initiateKhaltiPayment(String paymentId, BigDecimal amount, String transactionUuid, String propertyName, User tenant, String returnUrl) {
        if ("test_secret_key_123".equals(khaltiSecretKey) || khaltiSecretKey == null || khaltiSecretKey.isEmpty()) {
            // Mock khalti payment if dummy key is used
            String baseUrl = returnUrl != null ? returnUrl : "http://localhost:5175/payment/success";
            return baseUrl + "?pidx=" + transactionUuid + "&transaction_id=mock_txn_" + UUID.randomUUID().toString().substring(0,8) + "&amount=" + amount.multiply(new BigDecimal("100")).longValue() + "&purchase_order_id=" + paymentId;
        }

        RestTemplate restTemplate = new RestTemplate();
        HttpHeaders headers = new HttpHeaders();
        headers.set("Authorization", "Key " + khaltiSecretKey);
        headers.setContentType(MediaType.APPLICATION_JSON);

        // Khalti requires amount in paisa (multiply by 100)
        BigDecimal amountInPaisa = amount.multiply(new BigDecimal("100"));
        long paisaLong = amountInPaisa.longValue();

        Map<String, Object> payload = new HashMap<>();
        payload.put("return_url", returnUrl != null ? returnUrl : "http://localhost:5175/payment/success");
        // Try to extract website url from returnUrl, otherwise fallback
        String websiteUrl = returnUrl != null && returnUrl.contains("/payment") ? returnUrl.substring(0, returnUrl.indexOf("/payment")) : "http://localhost:5175";
        payload.put("website_url", websiteUrl);
        payload.put("amount", paisaLong);
        payload.put("purchase_order_id", paymentId);
        payload.put("purchase_order_name", propertyName);

        Map<String, String> customerInfo = new HashMap<>();
        customerInfo.put("name", tenant.getName());
        customerInfo.put("email", tenant.getEmail());
        
        String phone = tenant.getPhone();
        if (phone != null) {
            phone = phone.replaceAll("[^0-9]", ""); // Keep only digits
            if (phone.length() > 10) {
                phone = phone.substring(phone.length() - 10);
            } else if (phone.length() < 10) {
                phone = "9800000000";
            }
        } else {
            phone = "9800000000";
        }
        customerInfo.put("phone", phone);
        
        payload.put("customer_info", customerInfo);

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(payload, headers);
        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(
                    "https://a.khalti.com/api/v2/epayment/initiate/", request, Map.class);
            if (response.getBody() != null && response.getBody().containsKey("payment_url")) {
                return (String) response.getBody().get("payment_url");
            }
        } catch (org.springframework.web.client.HttpStatusCodeException e) {
            throw new RuntimeException("Khalti initiation failed: " + e.getResponseBodyAsString());
        } catch (Exception e) {
            throw new RuntimeException("Failed to initiate Khalti payment: " + e.getMessage());
        }
        return "http://localhost:5175/payment/failed";
    }

    public void verifyEsewa(String transactionUuid, String status) {
        Payment payment = paymentRepository.findByTransactionId(transactionUuid)
                .orElseThrow(() -> new RuntimeException("Payment not found"));

        if (payment.getStatus() == PaymentStatus.SUCCESS) {
            return; // Already processed, idempotent return
        }
        if (payment.getStatus() != PaymentStatus.PENDING) {
            throw new RuntimeException("Payment already processed with status: " + payment.getStatus());
        }

        // Server-to-Server Verification
        boolean isVerified = false;
        try {
            RestTemplate restTemplate = new RestTemplate();
            
            // Format amount exactly as sent to eSewa to avoid signature mismatch
            String amountStr = payment.getAmount().stripTrailingZeros().toPlainString();
            
            String url = "https://rc-epay.esewa.com.np/api/epay/transaction/status/?product_code=" + esewaMerchantCode + 
                         "&total_amount=" + amountStr + 
                         "&transaction_uuid=" + transactionUuid;
                         
            ResponseEntity<Map> response = restTemplate.getForEntity(url, Map.class);
            
            if (response.getBody() != null && "COMPLETE".equalsIgnoreCase((String) response.getBody().get("status"))) {
                isVerified = true;
            } else {
                System.err.println("eSewa verification returned invalid status: " + response.getBody());
            }
        } catch (Exception e) {
            System.err.println("Failed to verify eSewa transaction via API: " + e.getMessage());
            throw new RuntimeException("Payment verification failed: " + e.getMessage());
        }

        if (isVerified) {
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
                
                // Unify: Mark invoice as PAID or create a record
                if (payment.getInvoice() != null) {
                    Invoice matchedInvoice = payment.getInvoice();
                    matchedInvoice.setStatus(InvoiceStatus.PAID);
                    invoiceRepository.save(matchedInvoice);
                } else if (payment.getRentMonth() != null) {
                    Invoice newInvoice = Invoice.builder()
                            .booking(booking)
                            .tenant(payment.getTenant())
                            .rentAmount(payment.getAmount().subtract(
                                    payment.getElectricity().add(payment.getWater()).add(payment.getInternet()).add(payment.getOthers())
                            ))
                            .electricity(payment.getElectricity())
                            .water(payment.getWater())
                            .internet(payment.getInternet())
                            .others(payment.getOthers())
                            .amount(payment.getAmount())
                            .dueDate(LocalDateTime.now().toLocalDate())
                            .billingMonth(payment.getRentMonth())
                            .status(InvoiceStatus.PAID)
                            .build();
                    invoiceRepository.save(newInvoice);
                }
            }
            
            paymentRepository.save(payment);
            
            // Auto-Log Platform Commission Expense
            if (payment.getCommissionFee() != null && payment.getCommissionFee().compareTo(BigDecimal.ZERO) > 0) {
                Expense expense = Expense.builder()
                        .owner(payment.getOwner())
                        .property(payment.getBooking().getProperty())
                        .category("Platform Commission")
                        .description("Platform commission (2%) for " + payment.getType() + (payment.getRentMonth() != null ? " - " + payment.getRentMonth() : ""))
                        .amount(payment.getCommissionFee())
                        .expenseDate(LocalDateTime.now().toLocalDate())
                        .build();
                expenseRepository.save(expense);
            }

            notificationService.sendNotification(payment.getTenant(), "PAYMENT_SUCCESS", "Payment Successful", "Your payment of Rs. " + payment.getAmount() + " via eSewa was successful.");
            notificationService.sendNotification(payment.getOwner(), "PAYMENT_RECEIVED", "Payment Received", "You received a payment of Rs. " + payment.getAmount() + " via eSewa for " + (payment.getRentMonth() != null ? payment.getRentMonth() : "rent") + ".");
        } else {
            payment.setStatus(PaymentStatus.FAILED);
            paymentRepository.save(payment);
        }
    }

    public void verifyKhalti(String pidx, String transactionId, String amount, String paymentIdStr) {
        UUID paymentId = UUID.fromString(paymentIdStr);
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new RuntimeException("Payment not found"));

        if (payment.getStatus() == PaymentStatus.SUCCESS) {
            return; // Already processed, idempotent return
        }

        if (payment.getStatus() != PaymentStatus.PENDING) {
            throw new RuntimeException("Payment already processed with status: " + payment.getStatus());
        }

        if (!"test_secret_key_123".equals(khaltiSecretKey) && khaltiSecretKey != null && !khaltiSecretKey.isEmpty()) {
            // Call Khalti Lookup API
            try {
                RestTemplate restTemplate = new RestTemplate();
                HttpHeaders headers = new HttpHeaders();
                headers.set("Authorization", "Key " + khaltiSecretKey);
                headers.setContentType(MediaType.APPLICATION_JSON);

                Map<String, String> payload = new HashMap<>();
                payload.put("pidx", pidx);

                HttpEntity<Map<String, String>> request = new HttpEntity<>(payload, headers);
                ResponseEntity<Map> response = restTemplate.postForEntity(
                        "https://a.khalti.com/api/v2/epayment/lookup/", request, Map.class);
                
                if (response.getBody() == null || !"Completed".equalsIgnoreCase((String) response.getBody().get("status"))) {
                    throw new RuntimeException("Khalti verification failed or not completed. Status: " + 
                            (response.getBody() != null ? response.getBody().get("status") : "unknown"));
                }
            } catch (org.springframework.web.client.HttpStatusCodeException e) {
                System.err.println("Khalti verification API call failed: " + e.getResponseBodyAsString());
                throw new RuntimeException("Khalti Verification failed: " + e.getResponseBodyAsString());
            } catch (Exception e) {
                System.err.println("Khalti verification API call failed: " + e.getMessage());
                throw new RuntimeException("Payment verification failed: " + e.getMessage());
            }
        }

        payment.setStatus(PaymentStatus.SUCCESS);
        payment.setPaidAt(LocalDateTime.now());
        payment.setTransactionId(transactionId != null ? transactionId : pidx);
        
        if (payment.getType() == PaymentType.RENT) {
            Booking booking = payment.getBooking();
            if (booking.getNextRentDueDate() != null) {
                booking.setNextRentDueDate(booking.getNextRentDueDate().plusMonths(1));
            } else {
                booking.setNextRentDueDate(LocalDateTime.now().toLocalDate().plusMonths(1));
            }
            bookingRepository.save(booking);
            
            // Unify: Mark invoice as PAID or create a record
            if (payment.getInvoice() != null) {
                Invoice matchedInvoice = payment.getInvoice();
                matchedInvoice.setStatus(InvoiceStatus.PAID);
                invoiceRepository.save(matchedInvoice);
            } else if (payment.getRentMonth() != null) {
                Invoice newInvoice = Invoice.builder()
                        .booking(booking)
                        .tenant(payment.getTenant())
                        .rentAmount(payment.getAmount().subtract(
                                payment.getElectricity().add(payment.getWater()).add(payment.getInternet()).add(payment.getOthers())
                        ))
                        .electricity(payment.getElectricity())
                        .water(payment.getWater())
                        .internet(payment.getInternet())
                        .others(payment.getOthers())
                        .amount(payment.getAmount())
                        .dueDate(LocalDateTime.now().toLocalDate())
                        .billingMonth(payment.getRentMonth())
                        .status(InvoiceStatus.PAID)
                        .build();
                invoiceRepository.save(newInvoice);
            }
        }
        
        paymentRepository.save(payment);

        // Auto-Log Platform Commission Expense
        if (payment.getCommissionFee() != null && payment.getCommissionFee().compareTo(BigDecimal.ZERO) > 0) {
            Expense expense = Expense.builder()
                    .owner(payment.getOwner())
                    .property(payment.getBooking().getProperty())
                    .category("Platform Commission")
                    .description("Platform commission (2%) for " + payment.getType() + (payment.getRentMonth() != null ? " - " + payment.getRentMonth() : ""))
                    .amount(payment.getCommissionFee())
                    .expenseDate(LocalDateTime.now().toLocalDate())
                    .build();
            expenseRepository.save(expense);
        }

        notificationService.sendNotification(payment.getTenant(), "PAYMENT_SUCCESS", "Payment Successful", "Your payment of Rs. " + payment.getAmount() + " via Khalti was successful.");
        notificationService.sendNotification(payment.getOwner(), "PAYMENT_RECEIVED", "Payment Received", "You received a payment of Rs. " + payment.getAmount() + " via Khalti for " + (payment.getRentMonth() != null ? payment.getRentMonth() : "rent") + ".");
    }

    public void syncPastPayments() {
        List<Payment> successfulPayments = paymentRepository.findAll().stream()
                .filter(p -> p.getStatus() == PaymentStatus.SUCCESS)
                .collect(Collectors.toList());

        for (Payment payment : successfulPayments) {
            Booking booking = payment.getBooking();
            
            // Sync Invoices
            if (payment.getInvoice() != null) {
                Invoice matchedInvoice = payment.getInvoice();
                matchedInvoice.setStatus(InvoiceStatus.PAID);
                invoiceRepository.save(matchedInvoice);
            } else if (payment.getRentMonth() != null) {
                boolean exists = invoiceRepository.existsByBookingIdAndBillingMonth(booking.getId(), payment.getRentMonth());
                if (!exists) {
                    Invoice newInvoice = Invoice.builder()
                            .booking(booking)
                            .tenant(payment.getTenant())
                            .rentAmount(payment.getAmount())
                            .electricity(BigDecimal.ZERO)
                            .water(BigDecimal.ZERO)
                            .internet(BigDecimal.ZERO)
                            .others(BigDecimal.ZERO)
                            .amount(payment.getAmount())
                            .dueDate(payment.getPaidAt() != null ? payment.getPaidAt().toLocalDate() : LocalDateTime.now().toLocalDate())
                            .billingMonth(payment.getRentMonth())
                            .status(InvoiceStatus.PAID)
                            .build();
                    invoiceRepository.save(newInvoice);
                }
            }

            // Sync Expenses
            if (payment.getCommissionFee() != null && payment.getCommissionFee().compareTo(BigDecimal.ZERO) > 0) {
                // Check if expense already exists
                boolean expenseExists = expenseRepository.findByOwnerEmailOrderByExpenseDateDesc(payment.getOwner().getEmail()).stream()
                    .anyMatch(e -> e.getAmount().compareTo(payment.getCommissionFee()) == 0 && "Platform Commission".equals(e.getCategory()) && e.getProperty().getId().equals(payment.getBooking().getProperty().getId()));
                
                if (!expenseExists) {
                    Expense expense = Expense.builder()
                            .owner(payment.getOwner())
                            .property(payment.getBooking().getProperty())
                            .category("Platform Commission")
                            .description("Platform commission (2%) for " + payment.getType() + (payment.getRentMonth() != null ? " - " + payment.getRentMonth() : ""))
                            .amount(payment.getCommissionFee())
                            .expenseDate(payment.getPaidAt() != null ? payment.getPaidAt().toLocalDate() : LocalDateTime.now().toLocalDate())
                            .build();
                    expenseRepository.save(expense);
                }
            }
        }
    }

    public List<PaymentResponseDto> getPaymentHistory(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return paymentRepository.findAll().stream()
                .filter(p -> (p.getTenant() != null && p.getTenant().getId().equals(user.getId())) || 
                             (p.getOwner() != null && p.getOwner().getId().equals(user.getId())))
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public Map<String, Object> getOwnerSummary(String ownerEmail) {
        List<Payment> payments = paymentRepository.findAll().stream()
                .filter(p -> p.getOwner() != null && p.getOwner().getEmail().equals(ownerEmail) && p.getStatus() == PaymentStatus.SUCCESS)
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
                .bookingId(payment.getBooking() != null ? payment.getBooking().getId() : null)
                .propertyTitle(payment.getBooking() != null && payment.getBooking().getProperty() != null ? payment.getBooking().getProperty().getTitle() : "Unknown Property")
                .tenantName(payment.getTenant() != null ? payment.getTenant().getName() : "Unknown Tenant")
                .amount(payment.getAmount())
                .commissionFee(payment.getCommissionFee())
                .type(payment.getType())
                .gateway(payment.getGateway())
                .status(payment.getStatus())
                .transactionId(payment.getTransactionId())
                .paidAt(payment.getPaidAt())
                .build();
    }
}
