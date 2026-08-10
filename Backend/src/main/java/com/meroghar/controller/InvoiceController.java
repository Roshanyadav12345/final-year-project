package com.meroghar.controller;

import com.meroghar.dto.UtilityRequestDto;
import com.meroghar.model.Invoice;
import com.meroghar.repository.InvoiceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/invoices")
@RequiredArgsConstructor
public class InvoiceController {

    private final InvoiceRepository invoiceRepository;
    private final com.meroghar.service.InvoiceService invoiceService;

    @GetMapping("/my-invoices")
    @PreAuthorize("hasRole('TENANT')")
    public ResponseEntity<?> getTenantInvoices(Authentication authentication) {
        List<Invoice> invoices = invoiceRepository.findByTenantEmailOrderByDueDateDesc(authentication.getName());
        
        List<Map<String, Object>> response = invoices.stream().map(inv -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", inv.getId());
            map.put("amount", inv.getAmount());
            map.put("dueDate", inv.getDueDate());
            map.put("billingMonth", inv.getBillingMonth());
            map.put("status", inv.getStatus());
            map.put("propertyTitle", inv.getBooking() != null && inv.getBooking().getProperty() != null ? inv.getBooking().getProperty().getTitle() : "Unknown Property");
            map.put("propertyId", inv.getBooking() != null && inv.getBooking().getProperty() != null ? inv.getBooking().getProperty().getId() : null);
            map.put("bookingId", inv.getBooking() != null ? inv.getBooking().getId() : null);
            map.put("rentAmount", inv.getRentAmount());
            map.put("electricity", inv.getElectricity());
            map.put("water", inv.getWater());
            map.put("internet", inv.getInternet());
            map.put("others", inv.getOthers());
            return map;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(Map.of("success", true, "data", response));
    }

    @GetMapping("/owner")
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<?> getOwnerInvoices(Authentication authentication) {
        List<Invoice> invoices = invoiceRepository.findByBookingPropertyOwnerEmailOrderByDueDateDesc(authentication.getName());
        
        List<Map<String, Object>> response = invoices.stream().map(inv -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", inv.getId());
            map.put("amount", inv.getAmount());
            map.put("dueDate", inv.getDueDate());
            map.put("billingMonth", inv.getBillingMonth());
            map.put("status", inv.getStatus());
            map.put("propertyTitle", inv.getBooking() != null && inv.getBooking().getProperty() != null ? inv.getBooking().getProperty().getTitle() : "Unknown Property");
            map.put("tenantName", inv.getTenant() != null ? inv.getTenant().getName() : "Unknown Tenant");
            map.put("rentAmount", inv.getRentAmount());
            map.put("electricity", inv.getElectricity());
            map.put("water", inv.getWater());
            map.put("internet", inv.getInternet());
            map.put("others", inv.getOthers());
            return map;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(Map.of("success", true, "data", response));
    }

    @PutMapping("/{id}/utilities")
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<?> updateUtilities(
            @PathVariable UUID id,
            @RequestBody UtilityRequestDto request,
            Authentication authentication) {
            
        Invoice invoice = invoiceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Invoice not found"));

        // Verify ownership
        if (!invoice.getBooking().getProperty().getOwner().getEmail().equals(authentication.getName())) {
            return ResponseEntity.status(403).body(Map.of("success", false, "message", "Not authorized"));
        }

        if (!"PENDING".equals(invoice.getStatus().name())) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Cannot update utilities for non-pending invoice"));
        }

        invoice.setElectricity(request.getElectricity() != null ? request.getElectricity() : BigDecimal.ZERO);
        invoice.setWater(request.getWater() != null ? request.getWater() : BigDecimal.ZERO);
        invoice.setInternet(request.getInternet() != null ? request.getInternet() : BigDecimal.ZERO);
        invoice.setOthers(request.getOthers() != null ? request.getOthers() : BigDecimal.ZERO);

        // Recalculate total amount
        BigDecimal total = invoice.getRentAmount()
                .add(invoice.getElectricity())
                .add(invoice.getWater())
                .add(invoice.getInternet())
                .add(invoice.getOthers());
        invoice.setAmount(total);

        invoiceRepository.save(invoice);

        return ResponseEntity.ok(Map.of("success", true, "message", "Utilities updated successfully"));
    }

    @PostMapping("/generate/{bookingId}")
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<?> generateManualInvoice(
            @PathVariable UUID bookingId,
            Authentication authentication) {
        try {
            Invoice invoice = invoiceService.generateManualInvoice(bookingId, authentication.getName());
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Invoice generated successfully",
                    "data", invoice.getId()
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", e.getMessage()
            ));
        }
    }
}
