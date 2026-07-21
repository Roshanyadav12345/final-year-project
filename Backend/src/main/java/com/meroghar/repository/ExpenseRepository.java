package com.meroghar.repository;

import com.meroghar.model.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ExpenseRepository extends JpaRepository<Expense, UUID> {
    List<Expense> findByOwnerEmailOrderByExpenseDateDesc(String email);
    List<Expense> findByPropertyIdOrderByExpenseDateDesc(UUID propertyId);
}
