package com.meroghar.controller;

import com.meroghar.dto.ApiResponse;
import com.meroghar.dto.AssignmentRequestDto;
import com.meroghar.dto.AssignmentResponseDto;
import com.meroghar.service.InspectorAssignmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/assignments")
@RequiredArgsConstructor
public class InspectorAssignmentController {

    private final InspectorAssignmentService assignmentService;

    @PostMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<AssignmentResponseDto>> assignInspector(
            @Valid @RequestBody AssignmentRequestDto request) {
        return ResponseEntity.ok(ApiResponse.<AssignmentResponseDto>builder()
                .success(true)
                .message("Inspector assigned successfully")
                .data(assignmentService.assignInspector(request))
                .build());
    }

    @GetMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<List<AssignmentResponseDto>>> getAllAssignments() {
        return ResponseEntity.ok(ApiResponse.<List<AssignmentResponseDto>>builder()
                .success(true)
                .message("Assignments retrieved")
                .data(assignmentService.getAllAssignments())
                .build());
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('INSPECTOR')")
    public ResponseEntity<ApiResponse<List<AssignmentResponseDto>>> getMyAssignments(Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.<List<AssignmentResponseDto>>builder()
                .success(true)
                .message("Assignments retrieved")
                .data(assignmentService.getMyAssignments(authentication.getName()))
                .build());
    }

    @PatchMapping("/{id}/report")
    @PreAuthorize("hasRole('INSPECTOR')")
    public ResponseEntity<ApiResponse<AssignmentResponseDto>> submitReport(
            @PathVariable UUID id,
            @RequestBody Map<String, String> payload,
            Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.<AssignmentResponseDto>builder()
                .success(true)
                .message("Report submitted")
                .data(assignmentService.submitReport(id, payload, authentication.getName()))
                .build());
    }
}
