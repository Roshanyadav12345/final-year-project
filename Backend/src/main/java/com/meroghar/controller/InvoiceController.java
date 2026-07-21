package com.meroghar.controller;

import com.meroghar.model.Invoice;
import com.meroghar.repository.InvoiceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/invoices")
@RequiredArgsConstructor
public class InvoiceController {

    private final InvoiceRepository invoiceRepository;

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
            map.put("propertyTitle", inv.getBooking().getProperty().getTitle());
            map.put("propertyId", inv.getBooking().getProperty().getId());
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
            map.put("propertyTitle", inv.getBooking().getProperty().getTitle());
            map.put("tenantName", inv.getTenant().getName());
            return map;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(Map.of("success", true, "data", response));
    }
}
