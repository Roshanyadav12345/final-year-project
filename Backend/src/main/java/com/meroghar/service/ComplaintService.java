package com.meroghar.service;

import com.meroghar.dto.ComplaintRequestDto;
import com.meroghar.dto.ComplaintResponseDto;
import com.meroghar.model.Complaint;
import com.meroghar.model.Property;
import com.meroghar.model.User;
import com.meroghar.model.enums.ComplaintStatus;
import com.meroghar.repository.ComplaintRepository;
import com.meroghar.repository.PropertyRepository;
import com.meroghar.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final CloudinaryService cloudinaryService;

    public ComplaintResponseDto createComplaint(ComplaintRequestDto request, String tenantEmail) {
        User tenant = userRepository.findByEmail(tenantEmail)
                .orElseThrow(() -> new RuntimeException("Tenant not found"));

        Property property = propertyRepository.findById(request.getPropertyId())
                .orElseThrow(() -> new RuntimeException("Property not found"));

        Complaint complaint = Complaint.builder()
                .tenant(tenant)
                .property(property)
                .title(request.getTitle())
                .description(request.getDescription())
                .status(ComplaintStatus.OPEN)
                .build();

        Complaint savedComplaint = complaintRepository.save(complaint);

        notificationService.sendNotification(
                property.getOwner(),
                "NEW_COMPLAINT",
                "New Complaint Submitted",
                "A tenant has submitted a new complaint regarding " + property.getTitle()
        );

        return mapToResponse(savedComplaint);
    }

    public List<ComplaintResponseDto> getMyComplaints(String tenantEmail) {
        return complaintRepository.findAll().stream()
                .filter(c -> c.getTenant().getEmail().equals(tenantEmail))
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<ComplaintResponseDto> getPropertyComplaints(UUID propertyId, String ownerEmail) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new RuntimeException("Property not found"));

        if (!property.getOwner().getEmail().equals(ownerEmail)) {
            throw new RuntimeException("Unauthorized");
        }

        return complaintRepository.findAll().stream()
                .filter(c -> c.getProperty().getId().equals(propertyId))
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<ComplaintResponseDto> getOwnerComplaints(String ownerEmail) {
        return complaintRepository.findAll().stream()
                .filter(c -> c.getProperty().getOwner().getEmail().equals(ownerEmail))
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public ComplaintResponseDto updateComplaintStatus(UUID complaintId, Map<String, String> payload, String userEmail, boolean isAdmin) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));

        if (!isAdmin && !complaint.getProperty().getOwner().getEmail().equals(userEmail)) {
            throw new RuntimeException("Unauthorized");
        }

        ComplaintStatus newStatus = ComplaintStatus.valueOf(payload.get("status"));
        complaint.setStatus(newStatus);

        if (newStatus == ComplaintStatus.RESOLVED) {
            complaint.setResolvedAt(LocalDateTime.now());
        }

        Complaint updatedComplaint = complaintRepository.save(complaint);

        notificationService.sendNotification(
                complaint.getTenant(),
                "COMPLAINT_UPDATE",
                "Complaint Status Updated",
                "Your complaint '" + complaint.getTitle() + "' has been updated to " + newStatus
        );

        return mapToResponse(updatedComplaint);
    }

    public ComplaintResponseDto addOwnerResponse(UUID complaintId, Map<String, String> payload, String ownerEmail) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));

        if (!complaint.getProperty().getOwner().getEmail().equals(ownerEmail)) {
            throw new RuntimeException("Unauthorized");
        }

        complaint.setOwnerResponse(payload.get("response"));
        Complaint updatedComplaint = complaintRepository.save(complaint);

        notificationService.sendNotification(
                complaint.getTenant(),
                "COMPLAINT_RESPONSE",
                "New Response to your Complaint",
                "The owner has replied to your complaint: " + complaint.getTitle()
        );

        return mapToResponse(updatedComplaint);
    }

    public ComplaintResponseDto uploadComplaintImage(UUID complaintId, MultipartFile file, String tenantEmail) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));

        if (!complaint.getTenant().getEmail().equals(tenantEmail)) {
            throw new RuntimeException("Unauthorized");
        }

        try {
            String imageUrl = cloudinaryService.uploadImage(file);
            complaint.setImageUrl(imageUrl);
            Complaint updatedComplaint = complaintRepository.save(complaint);
            return mapToResponse(updatedComplaint);
        } catch (Exception e) {
            throw new RuntimeException("Failed to upload image: " + e.getMessage());
        }
    }

    public ComplaintResponseDto uploadOwnerComplaintImage(UUID complaintId, MultipartFile file, String ownerEmail) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));

        if (!complaint.getProperty().getOwner().getEmail().equals(ownerEmail)) {
            throw new RuntimeException("Unauthorized");
        }

        try {
            String imageUrl = cloudinaryService.uploadImage(file);
            complaint.setOwnerImageUrl(imageUrl);
            Complaint updatedComplaint = complaintRepository.save(complaint);
            
            notificationService.sendNotification(
                    complaint.getTenant(),
                    "COMPLAINT_RESPONSE",
                    "New Proof Photo Uploaded",
                    "The owner has uploaded a photo for your complaint: " + complaint.getTitle()
            );
            
            return mapToResponse(updatedComplaint);
        } catch (Exception e) {
            throw new RuntimeException("Failed to upload image: " + e.getMessage());
        }
    }

    private ComplaintResponseDto mapToResponse(Complaint complaint) {
        return ComplaintResponseDto.builder()
                .id(complaint.getId())
                .propertyTitle(complaint.getProperty().getTitle())
                .tenantName(complaint.getTenant().getName())
                .title(complaint.getTitle())
                .description(complaint.getDescription())
                .status(complaint.getStatus())
                .ownerResponse(complaint.getOwnerResponse())
                .imageUrl(complaint.getImageUrl())
                .ownerImageUrl(complaint.getOwnerImageUrl())
                .createdAt(complaint.getCreatedAt())
                .resolvedAt(complaint.getResolvedAt())
                .build();
    }
}
