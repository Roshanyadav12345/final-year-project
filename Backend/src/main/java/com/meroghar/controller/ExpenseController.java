package com.meroghar.controller;

import com.meroghar.model.Expense;
import com.meroghar.model.Property;
import com.meroghar.model.User;
import com.meroghar.repository.ExpenseRepository;
import com.meroghar.repository.PropertyRepository;
import com.meroghar.repository.UserRepository;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/expenses")
@RequiredArgsConstructor
public class ExpenseController {

    private final ExpenseRepository expenseRepository;
    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;

    @PostMapping
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<?> addExpense(@RequestBody ExpenseRequest request, Authentication authentication) {
        User owner = userRepository.findByEmail(authentication.getName()).orElseThrow();
        Property property = propertyRepository.findById(request.getPropertyId()).orElseThrow();
        
        if (!property.getOwner().getId().equals(owner.getId())) {
            return ResponseEntity.status(403).body(Map.of("success", false, "message", "Unauthorized to add expense for this property"));
        }

        Expense expense = Expense.builder()
                .owner(owner)
                .property(property)
                .category(request.getCategory())
                .description(request.getDescription())
                .amount(request.getAmount())
                .expenseDate(request.getExpenseDate())
                .build();
                
        expenseRepository.save(expense);
        return ResponseEntity.ok(Map.of("success", true, "message", "Expense logged successfully"));
    }

    @GetMapping("/owner")
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<?> getOwnerExpenses(Authentication authentication) {
        List<Expense> expenses = expenseRepository.findByOwnerEmailOrderByExpenseDateDesc(authentication.getName());
        
        List<Map<String, Object>> response = expenses.stream().map(e -> {
            Map<String, Object> map = new java.util.HashMap<>();
            map.put("id", e.getId());
            map.put("propertyTitle", e.getProperty().getTitle());
            map.put("category", e.getCategory());
            map.put("description", e.getDescription());
            map.put("amount", e.getAmount());
            map.put("expenseDate", e.getExpenseDate());
            return map;
        }).collect(Collectors.toList());
        
        return ResponseEntity.ok(Map.of("success", true, "data", response));
    }
    
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<?> deleteExpense(@PathVariable UUID id, Authentication authentication) {
        Expense expense = expenseRepository.findById(id).orElseThrow();
        if (!expense.getOwner().getEmail().equals(authentication.getName())) {
            return ResponseEntity.status(403).body(Map.of("success", false, "message", "Unauthorized"));
        }
        expenseRepository.delete(expense);
        return ResponseEntity.ok(Map.of("success", true, "message", "Expense deleted"));
    }
}

@Data
class ExpenseRequest {
    private UUID propertyId;
    private String category;
    private String description;
    private BigDecimal amount;
    private LocalDate expenseDate;
}
