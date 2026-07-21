package com.meroghar.controller;

import com.meroghar.dto.ApiResponse;
import com.meroghar.model.User;
import com.meroghar.model.enums.KycStatus;
import com.meroghar.repository.UserRepository;
import com.meroghar.service.CloudinaryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/kyc")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class KycController {

    private final UserRepository userRepository;
    private final CloudinaryService cloudinaryService;

    @PostMapping("/upload")
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<ApiResponse<String>> uploadKycDocument(
            @RequestHeader("userId") UUID userId,
            @RequestParam("file") MultipartFile file) {
        
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        try {
            String documentUrl = cloudinaryService.uploadImage(file);
            user.setKycDocumentUrl(documentUrl);
            user.setKycStatus(KycStatus.PENDING);
            userRepository.save(user);

            return ResponseEntity.ok(ApiResponse.<String>builder()
                    .success(true)
                    .message("KYC Document uploaded successfully")
                    .data(documentUrl)
                    .build());
        } catch (IOException e) {
            return ResponseEntity.badRequest().body(ApiResponse.<String>builder()
                    .success(false)
                    .message("Failed to upload document")
                    .build());
        }
    }

    @GetMapping("/requests")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getKycRequests() {
        List<Map<String, Object>> requests = userRepository.findAll().stream()
                .filter(u -> u.getKycStatus() == KycStatus.PENDING)
                .map(u -> Map.<String, Object>of(
                        "userId", u.getId(),
                        "name", u.getName(),
                        "email", u.getEmail(),
                        "documentUrl", u.getKycDocumentUrl(),
                        "status", u.getKycStatus()
                ))
                .collect(Collectors.toList());

        return ResponseEntity.ok(ApiResponse.<List<Map<String, Object>>>builder()
                .success(true)
                .message("KYC requests retrieved")
                .data(requests)
                .build());
    }

    @PatchMapping("/{userId}/status")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<String>> updateKycStatus(
            @PathVariable UUID userId,
            @RequestParam KycStatus status) {
        
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setKycStatus(status);
        if (status == KycStatus.APPROVED) {
            user.setVerified(true);
        } else {
            user.setVerified(false);
        }
        userRepository.save(user);

        return ResponseEntity.ok(ApiResponse.<String>builder()
                .success(true)
                .message("KYC status updated to " + status)
                .build());
    }
}
