package com.meroghar.controller;

import com.meroghar.dto.ApiResponse;
import com.meroghar.dto.PaymentRequestDto;
import com.meroghar.dto.PaymentResponseDto;
import com.meroghar.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @GetMapping("/sync-past")
    public ResponseEntity<?> syncPastPayments() {
        try {
            paymentService.syncPastPayments();
            return ResponseEntity.ok(Map.of("success", true, "message", "Synced past payments"));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @PostMapping("/initiate")
    @PreAuthorize("hasRole('TENANT')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> initiatePayment(
            @Valid @RequestBody PaymentRequestDto request,
            Authentication authentication) {
        try {
            return ResponseEntity.ok(ApiResponse.<Map<String, Object>>builder()
                    .success(true)
                    .message("Payment initiated")
                    .data(paymentService.initiatePayment(request, authentication.getName()))
                    .build());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.<Map<String, Object>>builder()
                    .success(false)
                    .message(e.getMessage())
                    .build());
        }
    }

    @GetMapping("/verify") // eSewa callback (GET)
    public ResponseEntity<ApiResponse<Object>> verifyEsewa(
            @RequestParam("transaction_uuid") String transactionUuid,
            @RequestParam("status") String status) {
        try {
            System.out.println("Verifying eSewa with UUID: " + transactionUuid + " and status: " + status);
            paymentService.verifyEsewa(transactionUuid, status);
            return ResponseEntity.ok(ApiResponse.builder()
                    .success(true)
                    .message("eSewa Payment verified")
                    .data(null)
                    .build());
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body(ApiResponse.builder()
                    .success(false)
                    .message(e.getMessage())
                    .build());
        }
    }

    @PostMapping("/khalti-callback")
    public ResponseEntity<ApiResponse<Object>> verifyKhalti(@RequestBody Map<String, String> payload) {
        try {
            paymentService.verifyKhalti(
                    payload.get("pidx"),
                    payload.get("transactionId"),
                    payload.get("amount"),
                    payload.get("paymentId")
            );
            return ResponseEntity.ok(ApiResponse.builder()
                    .success(true)
                    .message("Khalti Payment verified")
                    .data(null)
                    .build());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.builder()
                    .success(false)
                    .message(e.getMessage())
                    .build());
        }
    }

    @GetMapping("/history")
    @PreAuthorize("hasAnyRole('TENANT', 'OWNER')")
    public ResponseEntity<ApiResponse<List<PaymentResponseDto>>> getPaymentHistory(Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.<List<PaymentResponseDto>>builder()
                .success(true)
                .message("Payment history retrieved")
                .data(paymentService.getPaymentHistory(authentication.getName()))
                .build());
    }

    @GetMapping("/owner-summary")
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getOwnerSummary(Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.<Map<String, Object>>builder()
                .success(true)
                .message("Payment summary retrieved")
                .data(paymentService.getOwnerSummary(authentication.getName()))
                .build());
    }
}
