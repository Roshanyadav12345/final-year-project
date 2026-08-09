package com.meroghar.service;

import com.meroghar.dto.CreateTourRequestDto;
import com.meroghar.dto.TourRequestDto;
import com.meroghar.model.Property;
import com.meroghar.model.TourRequest;
import com.meroghar.model.User;
import com.meroghar.model.enums.TourStatus;
import com.meroghar.repository.PropertyRepository;
import com.meroghar.repository.TourRequestRepository;
import com.meroghar.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class TourRequestService {

    private final TourRequestRepository tourRequestRepository;
    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public TourRequestDto createTourRequest(String tenantEmail, CreateTourRequestDto dto) {
        User tenant = userRepository.findByEmail(tenantEmail)
                .orElseThrow(() -> new RuntimeException("Tenant not found"));

        Property property = propertyRepository.findById(dto.getPropertyId())
                .orElseThrow(() -> new RuntimeException("Property not found"));

        TourRequest request = TourRequest.builder()
                .tenant(tenant)
                .owner(property.getOwner())
                .property(property)
                .scheduledDate(dto.getScheduledDate())
                .scheduledTime(dto.getScheduledTime())
                .status(TourStatus.PENDING)
                .build();

        TourRequest savedRequest = tourRequestRepository.save(request);

        notificationService.sendNotification(
                property.getOwner(),
                "TOUR_REQUEST",
                "New Tour Request",
                tenant.getName() + " wants to visit " + property.getTitle()
                        + " on " + dto.getScheduledDate() + " at " + dto.getScheduledTime()
        );

        return mapToDto(savedRequest);
    }

    public List<TourRequestDto> getToursForTenant(String tenantEmail) {
        User tenant = userRepository.findByEmail(tenantEmail)
                .orElseThrow(() -> new RuntimeException("Tenant not found"));
        return tourRequestRepository.findByTenantIdOrderByCreatedAtDesc(tenant.getId())
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    public List<TourRequestDto> getToursForOwner(String ownerEmail) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new RuntimeException("Owner not found"));
        return tourRequestRepository.findByOwnerIdOrderByCreatedAtDesc(owner.getId())
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    public TourRequestDto updateTourStatus(UUID requestId, String ownerEmail, TourStatus status) {
        TourRequest request = tourRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Tour request not found"));

        if (!request.getOwner().getEmail().equals(ownerEmail)) {
            throw new RuntimeException("Unauthorized");
        }

        request.setStatus(status);
        TourRequest saved = tourRequestRepository.save(request);

        notificationService.sendNotification(
                request.getTenant(),
                "TOUR_" + status.name(),
                "Tour " + status.name().toLowerCase(),
                "Your tour request for " + request.getProperty().getTitle()
                        + " on " + request.getScheduledDate() + " was " + status.name().toLowerCase() + "."
        );

        return mapToDto(saved);
    }

    private TourRequestDto mapToDto(TourRequest request) {
        TourRequestDto dto = new TourRequestDto();
        dto.setId(request.getId());
        dto.setTenantId(request.getTenant().getId());
        dto.setTenantName(request.getTenant().getName());
        dto.setOwnerId(request.getOwner().getId());
        dto.setOwnerName(request.getOwner().getName());
        dto.setPropertyId(request.getProperty().getId());
        dto.setPropertyTitle(request.getProperty().getTitle());
        dto.setScheduledDate(request.getScheduledDate());
        dto.setScheduledTime(request.getScheduledTime());
        dto.setStatus(request.getStatus());
        dto.setCreatedAt(request.getCreatedAt());
        return dto;
    }
}
