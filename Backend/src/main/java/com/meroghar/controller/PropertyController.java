package com.meroghar.controller;

import com.meroghar.dto.ApiResponse;
import com.meroghar.dto.PaginatedResponseDto;
import com.meroghar.dto.PropertyRequest;
import com.meroghar.dto.PropertyResponse;
import com.meroghar.model.enums.PropertyType;
import com.meroghar.service.PropertyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/properties")
@RequiredArgsConstructor
public class PropertyController {

    private final PropertyService propertyService;

    @GetMapping
    public ResponseEntity<ApiResponse<PaginatedResponseDto<PropertyResponse>>> getAllProperties(
            @RequestParam(required = false) PropertyType type,
            @RequestParam(required = false) java.math.BigDecimal minPrice,
            @RequestParam(required = false) java.math.BigDecimal maxPrice,
            @RequestParam(required = false) Integer bedrooms,
            @RequestParam(required = false) Integer bathrooms,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) List<String> amenities,
            @RequestParam(required = false) Boolean vacantSoon,
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lng,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        return ResponseEntity.ok(ApiResponse.<PaginatedResponseDto<PropertyResponse>>builder()
                .success(true)
                .message("Properties retrieved successfully")
                .data(propertyService.getAllProperties(type, minPrice, maxPrice, bedrooms, bathrooms, city, amenities, vacantSoon, lat, lng, page, size))
                .build());
    }

    @GetMapping("/owner")
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<ApiResponse<List<PropertyResponse>>> getOwnerProperties(Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.<List<PropertyResponse>>builder()
                .success(true)
                .message("Owner properties retrieved successfully")
                .data(propertyService.getOwnerProperties(authentication.getName()))
                .build());
    }

    @GetMapping("/unverified")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<List<PropertyResponse>>> getUnverifiedProperties() {
        return ResponseEntity.ok(ApiResponse.<List<PropertyResponse>>builder()
                .success(true)
                .message("Unverified properties retrieved successfully")
                .data(propertyService.getUnverifiedProperties())
                .build());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<PropertyResponse>> getPropertyById(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.<PropertyResponse>builder()
                .success(true)
                .message("Property retrieved successfully")
                .data(propertyService.getPropertyById(id))
                .build());
    }

    @PostMapping
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<ApiResponse<PropertyResponse>> createProperty(
            @Valid @RequestBody PropertyRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.<PropertyResponse>builder()
                .success(true)
                .message("Property created successfully")
                .data(propertyService.createProperty(request, authentication.getName()))
                .build());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<ApiResponse<PropertyResponse>> updateProperty(
            @PathVariable UUID id,
            @Valid @RequestBody PropertyRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.<PropertyResponse>builder()
                .success(true)
                .message("Property updated successfully")
                .data(propertyService.updateProperty(id, request, authentication.getName()))
                .build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('OWNER', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Object>> deleteProperty(
            @PathVariable UUID id,
            Authentication authentication) {
        
        boolean isAdmin = authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(a -> a.equals("ROLE_SUPER_ADMIN"));

        propertyService.deleteProperty(id, authentication.getName(), isAdmin);
        
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .message("Property deleted successfully")
                .data(null)
                .build());
    }

    @PostMapping("/{id}/images")
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<ApiResponse<Object>> uploadImages(
            @PathVariable UUID id,
            @RequestParam("files") List<MultipartFile> files,
            Authentication authentication) {
        try {
            propertyService.uploadImages(id, files, authentication.getName());
            return ResponseEntity.ok(ApiResponse.builder()
                    .success(true)
                    .message("Images uploaded successfully")
                    .data(null)
                    .build());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.builder()
                    .success(false)
                    .message(e.getMessage())
                    .build());
        }
    }

    @PatchMapping("/{id}/verify")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Object>> verifyProperty(@PathVariable UUID id) {
        propertyService.verifyProperty(id);
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .message("Property verified successfully")
                .data(null)
                .build());
    }

    @PatchMapping("/{id}/deactivate")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Object>> deactivateProperty(@PathVariable UUID id) {
        propertyService.deactivateProperty(id);
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .message("Property deactivated successfully")
                .data(null)
                .build());
    }

    @PatchMapping("/{id}/vacant-soon")
    @PreAuthorize("hasAnyRole('OWNER', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Object>> setVacantSoon(
            @PathVariable UUID id,
            @RequestBody Map<String, String> request,
            Authentication authentication) {

        boolean isAdmin = authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(a -> a.equals("ROLE_SUPER_ADMIN"));

        LocalDate availableDate = LocalDate.parse(request.get("availableDate"));
        propertyService.setVacantSoon(id, availableDate, authentication.getName(), isAdmin);
        return ResponseEntity.ok(ApiResponse.builder()
                .success(true)
                .message("Property marked as vacant soon")
                .data(null)
                .build());
    }
}
