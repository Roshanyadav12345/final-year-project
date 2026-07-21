package com.meroghar.controller;

import com.meroghar.dto.CreateTourRequestDto;
import com.meroghar.dto.TourRequestDto;
import com.meroghar.model.enums.TourStatus;
import com.meroghar.service.TourRequestService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/tours")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class TourRequestController {

    private final TourRequestService tourRequestService;

    @PostMapping
    public ResponseEntity<TourRequestDto> createTourRequest(
            Authentication authentication, 
            @RequestBody CreateTourRequestDto dto) {
        return ResponseEntity.ok(tourRequestService.createTourRequest(authentication.getName(), dto));
    }

    @GetMapping("/tenant")
    public ResponseEntity<List<TourRequestDto>> getToursForTenant(Authentication authentication) {
        return ResponseEntity.ok(tourRequestService.getToursForTenant(authentication.getName()));
    }

    @GetMapping("/owner")
    public ResponseEntity<List<TourRequestDto>> getToursForOwner(Authentication authentication) {
        return ResponseEntity.ok(tourRequestService.getToursForOwner(authentication.getName()));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<TourRequestDto> updateTourStatus(
            @PathVariable UUID id,
            Authentication authentication,
            @RequestParam TourStatus status) {
        return ResponseEntity.ok(tourRequestService.updateTourStatus(id, authentication.getName(), status));
    }
}
