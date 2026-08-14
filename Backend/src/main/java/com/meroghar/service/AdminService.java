package com.meroghar.service;

import com.meroghar.repository.BookingRepository;
import com.meroghar.repository.PaymentRepository;
import com.meroghar.repository.PropertyRepository;
import com.meroghar.repository.UserRepository;
import com.meroghar.model.User;
import com.meroghar.model.Payment;
import com.meroghar.model.enums.PaymentStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final PropertyRepository propertyRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;


    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public User toggleUserStatus(UUID userId, boolean isBanned) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setBanned(isBanned);
        return userRepository.save(user);
    }

    public List<com.meroghar.model.Property> getAllProperties() {
        return propertyRepository.findAll();
    }

    public void deleteProperty(UUID propertyId) {
        if (!propertyRepository.existsById(propertyId)) {
            throw new RuntimeException("Property not found");
        }
        propertyRepository.deleteById(propertyId);
    }

    public com.meroghar.model.Property togglePropertyVerification(UUID propertyId, boolean isVerified) {
        com.meroghar.model.Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new RuntimeException("Property not found"));
        property.setVerified(isVerified);
        return propertyRepository.save(property);
    }
}
