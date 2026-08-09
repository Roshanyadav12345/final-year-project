package com.meroghar.service;

import com.meroghar.dto.AssignmentRequestDto;
import com.meroghar.dto.AssignmentResponseDto;
import com.meroghar.model.InspectorAssignment;
import com.meroghar.model.Property;
import com.meroghar.model.User;
import com.meroghar.model.enums.AssignmentStatus;
import com.meroghar.model.enums.Role;
import com.meroghar.repository.InspectorAssignmentRepository;
import com.meroghar.repository.PropertyRepository;
import com.meroghar.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InspectorAssignmentService {

    private final InspectorAssignmentRepository assignmentRepository;
    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public AssignmentResponseDto assignInspector(AssignmentRequestDto request) {
        Property property = propertyRepository.findById(request.getPropertyId())
                .orElseThrow(() -> new RuntimeException("Property not found"));

        User inspector = userRepository.findById(request.getInspectorId())
                .orElseThrow(() -> new RuntimeException("Inspector not found"));

        if (inspector.getRole() != Role.INSPECTOR) {
            throw new RuntimeException("User is not an inspector");
        }

        InspectorAssignment assignment = InspectorAssignment.builder()
                .property(property)
                .inspector(inspector)
                .status(AssignmentStatus.ASSIGNED)
                .assignedDate(LocalDateTime.now())
                .build();

        InspectorAssignment savedAssignment = assignmentRepository.save(assignment);

        notificationService.sendNotification(
                inspector,
                "NEW_ASSIGNMENT",
                "New Property Inspection Assigned",
                "You have been assigned to inspect " + property.getTitle() + " at " + property.getAddress()
        );

        return mapToResponse(savedAssignment);
    }

    public List<AssignmentResponseDto> getAllAssignments() {
        return assignmentRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<AssignmentResponseDto> getMyAssignments(String inspectorEmail) {
        return assignmentRepository.findAll().stream()
                .filter(a -> a.getInspector().getEmail().equals(inspectorEmail))
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public AssignmentResponseDto submitReport(UUID assignmentId, Map<String, String> payload, String inspectorEmail) {
        InspectorAssignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new RuntimeException("Assignment not found"));

        if (!assignment.getInspector().getEmail().equals(inspectorEmail)) {
            throw new RuntimeException("Unauthorized");
        }

        AssignmentStatus newStatus = AssignmentStatus.valueOf(payload.get("status"));
        String report = payload.get("report");

        assignment.setStatus(newStatus);
        assignment.setReport(report);
        assignment.setCompletedDate(LocalDateTime.now());

        if (newStatus == AssignmentStatus.VERIFIED) {
            Property property = assignment.getProperty();
            property.setVerified(true);
            propertyRepository.save(property);

            notificationService.sendNotification(
                    property.getOwner(),
                    "PROPERTY_VERIFIED",
                    "Property Verified",
                    "Your property " + property.getTitle() + " has been successfully verified."
            );
        } else if (newStatus == AssignmentStatus.REJECTED) {
            notificationService.sendNotification(
                    assignment.getProperty().getOwner(),
                    "PROPERTY_REJECTED",
                    "Property Verification Failed",
                    "Your property " + assignment.getProperty().getTitle() + " failed verification. Reason: " + report
            );
        }

        InspectorAssignment updatedAssignment = assignmentRepository.save(assignment);
        return mapToResponse(updatedAssignment);
    }

    private AssignmentResponseDto mapToResponse(InspectorAssignment assignment) {
        return AssignmentResponseDto.builder()
                .id(assignment.getId())
                .propertyId(assignment.getProperty().getId())
                .propertyTitle(assignment.getProperty().getTitle())
                .propertyAddress(assignment.getProperty().getAddress())
                .propertyImage(assignment.getProperty().getImages() != null && !assignment.getProperty().getImages().isEmpty()
                        ? assignment.getProperty().getImages().get(0).getImageUrl() : null)
                .ownerName(assignment.getProperty().getOwner().getName())
                .ownerPhone(assignment.getProperty().getOwner().getPhone())
                .inspectorId(assignment.getInspector().getId())
                .inspectorName(assignment.getInspector().getName())
                .status(assignment.getStatus())
                .report(assignment.getReport())
                .assignedDate(assignment.getAssignedDate())
                .completedDate(assignment.getCompletedDate())
                .build();
    }
}
