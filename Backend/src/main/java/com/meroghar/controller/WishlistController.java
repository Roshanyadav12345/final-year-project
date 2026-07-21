package com.meroghar.controller;

import com.meroghar.model.Property;
import com.meroghar.model.User;
import com.meroghar.model.Wishlist;
import com.meroghar.repository.PropertyRepository;
import com.meroghar.repository.UserRepository;
import com.meroghar.repository.WishlistRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/wishlists")
@RequiredArgsConstructor
public class WishlistController {

    private final WishlistRepository wishlistRepository;
    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;

    @GetMapping
    @PreAuthorize("hasRole('TENANT')")
    public ResponseEntity<?> getMyWishlist(Authentication authentication) {
        List<Wishlist> wishlists = wishlistRepository.findByUserEmailOrderByCreatedAtDesc(authentication.getName());
        
        List<Map<String, Object>> response = wishlists.stream().map(w -> {
            Property p = w.getProperty();
            Map<String, Object> map = new HashMap<>();
            map.put("id", w.getId());
            map.put("propertyId", p.getId());
            map.put("title", p.getTitle());
            map.put("price", p.getPrice());
            map.put("address", p.getAddress());
            map.put("type", p.getType());
            map.put("bedrooms", p.getBedrooms());
            map.put("bathrooms", p.getBathrooms());
            map.put("area", p.getArea());
            map.put("vacantSoon", p.isVacantSoon());
            map.put("availableDate", p.getAvailableDate());
            if (!p.getImages().isEmpty()) {
                map.put("imageUrl", p.getImages().get(0).getImageUrl());
            }
            return map;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(Map.of("success", true, "data", response));
    }

    @GetMapping("/check/{propertyId}")
    @PreAuthorize("hasRole('TENANT')")
    public ResponseEntity<?> checkWishlist(@PathVariable UUID propertyId, Authentication authentication) {
        boolean exists = wishlistRepository.existsByUserEmailAndPropertyId(authentication.getName(), propertyId);
        return ResponseEntity.ok(Map.of("success", true, "isSaved", exists));
    }

    @PostMapping("/toggle/{propertyId}")
    @PreAuthorize("hasRole('TENANT')")
    @Transactional
    public ResponseEntity<?> toggleWishlist(@PathVariable UUID propertyId, Authentication authentication) {
        String email = authentication.getName();
        
        if (wishlistRepository.existsByUserEmailAndPropertyId(email, propertyId)) {
            wishlistRepository.deleteByUserEmailAndPropertyId(email, propertyId);
            return ResponseEntity.ok(Map.of("success", true, "message", "Removed from wishlist", "isSaved", false));
        } else {
            User user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
            Property property = propertyRepository.findById(propertyId).orElseThrow(() -> new RuntimeException("Property not found"));
            
            Wishlist wishlist = Wishlist.builder()
                    .user(user)
                    .property(property)
                    .build();
            wishlistRepository.save(wishlist);
            
            return ResponseEntity.ok(Map.of("success", true, "message", "Added to wishlist", "isSaved", true));
        }
    }
}
