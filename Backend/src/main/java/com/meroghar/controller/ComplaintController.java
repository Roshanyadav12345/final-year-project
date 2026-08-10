package com.meroghar.controller;

import com.meroghar.dto.ApiResponse;
import com.meroghar.dto.ComplaintRequestDto;
import com.meroghar.dto.ComplaintResponseDto;
import com.meroghar.service.ComplaintService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/complaints")
@RequiredArgsConstructor
public class ComplaintController {

    private final ComplaintService complaintService;

    @PostMapping
    @PreAuthorize("hasRole('TENANT')")
    public ResponseEntity<ApiResponse<ComplaintResponseDto>> createComplaint(
            @Valid @RequestBody ComplaintRequestDto request,
            Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.<ComplaintResponseDto>builder()
                .success(true)
                .message("Complaint created successfully")
                .data(complaintService.createComplaint(request, authentication.getName()))
                .build());
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('TENANT')")
    public ResponseEntity<ApiResponse<List<ComplaintResponseDto>>> getMyComplaints(Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.<List<ComplaintResponseDto>>builder()
                .success(true)
                .message("Complaints retrieved")
                .data(complaintService.getMyComplaints(authentication.getName()))
                .build());
    }

    @GetMapping("/owner")
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<ApiResponse<List<ComplaintResponseDto>>> getOwnerComplaints(Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.<List<ComplaintResponseDto>>builder()
                .success(true)
                .message("Complaints retrieved")
                .data(complaintService.getOwnerComplaints(authentication.getName()))
                .build());
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('OWNER', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<ComplaintResponseDto>> updateComplaintStatus(
            @PathVariable UUID id,
            @RequestBody Map<String, String> payload,
            Authentication authentication) {

        boolean isAdmin = authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(a -> a.equals("ROLE_SUPER_ADMIN"));

        return ResponseEntity.ok(ApiResponse.<ComplaintResponseDto>builder()
                .success(true)
                .message("Complaint status updated")
                .data(complaintService.updateComplaintStatus(id, payload, authentication.getName(), isAdmin))
                .build());
    }

    @PatchMapping("/{id}/response")
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<ApiResponse<ComplaintResponseDto>> addOwnerResponse(
            @PathVariable UUID id,
            @RequestBody Map<String, String> payload,
            Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.<ComplaintResponseDto>builder()
                .success(true)
                .message("Response added")
                .data(complaintService.addOwnerResponse(id, payload, authentication.getName()))
                .build());
    }

    @PostMapping("/{id}/image")
    @PreAuthorize("hasRole('TENANT')")
    public ResponseEntity<ApiResponse<ComplaintResponseDto>> uploadComplaintImage(
            @PathVariable UUID id,
            @RequestParam("file") MultipartFile file,
            Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.<ComplaintResponseDto>builder()
                .success(true)
                .message("Image uploaded successfully")
                .data(complaintService.uploadComplaintImage(id, file, authentication.getName()))
                .build());
    }

    @PostMapping("/{id}/owner-image")
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<ApiResponse<ComplaintResponseDto>> uploadOwnerComplaintImage(
            @PathVariable UUID id,
            @RequestParam("file") MultipartFile file,
            Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.<ComplaintResponseDto>builder()
                .success(true)
                .message("Proof photo uploaded successfully")
                .data(complaintService.uploadOwnerComplaintImage(id, file, authentication.getName()))
                .build());
    }
}
