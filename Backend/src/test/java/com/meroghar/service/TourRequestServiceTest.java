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
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class TourRequestServiceTest {

    @Mock
    private TourRequestRepository tourRequestRepository;

    @Mock
    private PropertyRepository propertyRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private TourRequestService tourRequestService;

    private User mockTenant;
    private User mockOwner;
    private Property mockProperty;

    @BeforeEach
    void setUp() {
        mockTenant = User.builder()
                .id(UUID.randomUUID())
                .name("Tenant")
                .email("tenant@example.com")
                .build();

        mockOwner = User.builder()
                .id(UUID.randomUUID())
                .name("Owner")
                .email("owner@example.com")
                .build();

        mockProperty = Property.builder()
                .id(UUID.randomUUID())
                .title("Test Property")
                .owner(mockOwner)
                .build();
    }

    @Test
    void createTourRequest_ShouldCreateAndReturnTourRequest() {
        // Arrange
        CreateTourRequestDto dto = new CreateTourRequestDto();
        dto.setPropertyId(mockProperty.getId());
        dto.setScheduledDate(LocalDate.now().plusDays(2));
        dto.setScheduledTime("10:00 AM");

        when(userRepository.findByEmail(mockTenant.getEmail())).thenReturn(Optional.of(mockTenant));
        when(propertyRepository.findById(mockProperty.getId())).thenReturn(Optional.of(mockProperty));

        TourRequest savedRequest = TourRequest.builder()
                .id(UUID.randomUUID())
                .tenant(mockTenant)
                .owner(mockOwner)
                .property(mockProperty)
                .scheduledDate(dto.getScheduledDate())
                .scheduledTime(dto.getScheduledTime())
                .status(TourStatus.PENDING)
                .build();

        when(tourRequestRepository.save(any(TourRequest.class))).thenReturn(savedRequest);

        // Act
        TourRequestDto result = tourRequestService.createTourRequest(mockTenant.getEmail(), dto);

        // Assert
        ArgumentCaptor<TourRequest> captor = ArgumentCaptor.forClass(TourRequest.class);
        verify(tourRequestRepository).save(captor.capture());
        TourRequest capturedRequest = captor.getValue();

        assertEquals(mockTenant, capturedRequest.getTenant());
        assertEquals(mockProperty, capturedRequest.getProperty());
        assertEquals(TourStatus.PENDING, capturedRequest.getStatus());

        assertNotNull(result);
        assertEquals(savedRequest.getId(), result.getId());
        assertEquals(dto.getScheduledDate(), result.getScheduledDate());
    }

    @Test
    void createTourRequest_ShouldThrowException_WhenTenantNotFound() {
        // Arrange
        CreateTourRequestDto dto = new CreateTourRequestDto();
        when(userRepository.findByEmail(anyString())).thenReturn(Optional.empty());

        // Act & Assert
        Exception exception = assertThrows(RuntimeException.class, () -> 
            tourRequestService.createTourRequest("notfound@example.com", dto));
        
        assertEquals("Tenant not found", exception.getMessage());
        verify(tourRequestRepository, never()).save(any());
    }

    @Test
    void updateTourStatus_ShouldUpdateStatus_WhenOwnerMatches() {
        // Arrange
        UUID requestId = UUID.randomUUID();
        TourRequest existingRequest = TourRequest.builder()
                .id(requestId)
                .tenant(mockTenant)
                .owner(mockOwner)
                .property(mockProperty)
                .status(TourStatus.PENDING)
                .build();

        when(tourRequestRepository.findById(requestId)).thenReturn(Optional.of(existingRequest));
        when(tourRequestRepository.save(any(TourRequest.class))).thenReturn(existingRequest);

        // Act
        TourRequestDto result = tourRequestService.updateTourStatus(requestId, mockOwner.getEmail(), TourStatus.CONFIRMED);

        // Assert
        assertEquals(TourStatus.CONFIRMED, existingRequest.getStatus());
        assertEquals(TourStatus.CONFIRMED, result.getStatus());
        verify(tourRequestRepository).save(existingRequest);
    }

    @Test
    void updateTourStatus_ShouldThrowException_WhenOwnerDoesNotMatch() {
        // Arrange
        UUID requestId = UUID.randomUUID();
        TourRequest existingRequest = TourRequest.builder()
                .id(requestId)
                .tenant(mockTenant)
                .owner(mockOwner) // owner@example.com
                .property(mockProperty)
                .build();

        when(tourRequestRepository.findById(requestId)).thenReturn(Optional.of(existingRequest));

        // Act & Assert
        Exception exception = assertThrows(RuntimeException.class, () -> 
            tourRequestService.updateTourStatus(requestId, "wrongowner@example.com", TourStatus.CONFIRMED));
            
        assertEquals("Unauthorized", exception.getMessage());
        verify(tourRequestRepository, never()).save(any());
    }
}
