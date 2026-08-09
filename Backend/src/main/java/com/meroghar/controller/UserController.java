package com.meroghar.controller;

import com.meroghar.dto.ApiResponse;
import com.meroghar.model.User;
import com.meroghar.model.enums.Role;
import com.meroghar.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;

    @GetMapping("/inspectors")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getInspectors() {
        List<Map<String, Object>> inspectors = userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.INSPECTOR)
                .map(u -> Map.<String, Object>of(
                        "id", u.getId(),
                        "name", u.getName(),
                        "email", u.getEmail()
                ))
                .collect(Collectors.toList());

        return ResponseEntity.ok(ApiResponse.<List<Map<String, Object>>>builder()
                .success(true)
                .message("Inspectors retrieved")
                .data(inspectors)
                .build());
    }

    @PutMapping("/payment-settings")
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<ApiResponse<User>> updatePaymentSettings(
            @RequestBody Map<String, String> request,
            org.springframework.security.core.Authentication authentication) {
        
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
                
        if (request.containsKey("esewaId")) {
            user.setEsewaId(request.get("esewaId"));
        }
        if (request.containsKey("khaltiId")) {
            user.setKhaltiId(request.get("khaltiId"));
        }
        
        userRepository.save(user);
        
        return ResponseEntity.ok(ApiResponse.<User>builder()
                .success(true)
                .message("Payment settings updated")
                .data(user)
                .build());
    }
}
