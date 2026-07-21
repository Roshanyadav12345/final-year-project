package com.meroghar.service;

import com.meroghar.dto.PaginatedResponseDto;
import com.meroghar.dto.PropertyRequest;
import com.meroghar.dto.PropertyResponse;
import com.meroghar.model.Property;
import com.meroghar.model.PropertyImage;
import com.meroghar.model.User;
import com.meroghar.model.enums.PropertyStatus;
import com.meroghar.model.enums.PropertyType;
import com.meroghar.repository.PropertyImageRepository;
import com.meroghar.repository.PropertyRepository;
import com.meroghar.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import com.meroghar.repository.PropertySpecification;
import lombok.RequiredArgsConstructor;

import java.io.IOException;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PropertyService {

    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;
    private final PropertyImageRepository propertyImageRepository;
    private final CloudinaryService cloudinaryService;

    public PaginatedResponseDto<PropertyResponse> getAllProperties(PropertyType type, java.math.BigDecimal minPrice, java.math.BigDecimal maxPrice, Integer bedrooms, Integer bathrooms, String city, int page, int size) {
        Specification<Property> spec = Specification.where(PropertySpecification.hasType(type))
                .and(PropertySpecification.hasMinPrice(minPrice))
                .and(PropertySpecification.hasMaxPrice(maxPrice))
                .and(PropertySpecification.hasBedrooms(bedrooms))
                .and(PropertySpecification.hasBathrooms(bathrooms))
                .and(PropertySpecification.cityContains(city));

        Pageable pageable = PageRequest.of(page, size);
        Page<Property> propertyPage = propertyRepository.findAll(spec, pageable);

        List<PropertyResponse> content = propertyPage.getContent().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());

        return PaginatedResponseDto.<PropertyResponse>builder()
                .content(content)
                .pageNo(propertyPage.getNumber())
                .pageSize(propertyPage.getSize())
                .totalElements(propertyPage.getTotalElements())
                .totalPages(propertyPage.getTotalPages())
                .last(propertyPage.isLast())
                .build();
    }

    public PaginatedResponseDto<PropertyResponse> getAllProperties(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Property> propertyPage = propertyRepository.findAll(pageable);

        List<PropertyResponse> content = propertyPage.getContent().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());

        return PaginatedResponseDto.<PropertyResponse>builder()
                .content(content)
                .pageNo(propertyPage.getNumber())
                .pageSize(propertyPage.getSize())
                .totalElements(propertyPage.getTotalElements())
                .totalPages(propertyPage.getTotalPages())
                .last(propertyPage.isLast())
                .build();
    }

    public List<PropertyResponse> getOwnerProperties(String ownerEmail) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new RuntimeException("Owner not found"));
        return propertyRepository.findByOwnerId(owner.getId()).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public PropertyResponse getPropertyById(UUID id) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Property not found"));
        return mapToResponse(property);
    }

    public PropertyResponse createProperty(PropertyRequest request, String ownerEmail) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new RuntimeException("Owner not found"));

        Property property = Property.builder()
                .owner(owner)
                .title(request.getTitle())
                .description(request.getDescription())
                .type(request.getType())
                .price(request.getPrice())
                .address(request.getAddress())
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .bedrooms(request.getBedrooms())
                .bathrooms(request.getBathrooms())
                .area(request.getArea())
                .amenities(request.getAmenities())
                .status(PropertyStatus.AVAILABLE)
                .vacantSoon(false)
                .isVerified(false)
                .build();

        Property savedProperty = propertyRepository.save(property);
        return mapToResponse(savedProperty);
    }

    public PropertyResponse updateProperty(UUID id, PropertyRequest request, String ownerEmail) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Property not found"));

        if (!property.getOwner().getEmail().equals(ownerEmail)) {
            throw new RuntimeException("Unauthorized to edit this property");
        }

        property.setTitle(request.getTitle());
        property.setDescription(request.getDescription());
        property.setType(request.getType());
        property.setPrice(request.getPrice());
        property.setAddress(request.getAddress());
        property.setLatitude(request.getLatitude());
        property.setLongitude(request.getLongitude());
        property.setBedrooms(request.getBedrooms());
        property.setBathrooms(request.getBathrooms());
        property.setArea(request.getArea());
        property.setAmenities(request.getAmenities());

        Property updatedProperty = propertyRepository.save(property);
        return mapToResponse(updatedProperty);
    }

    public void deleteProperty(UUID id, String email, boolean isAdmin) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Property not found"));

        if (!isAdmin && !property.getOwner().getEmail().equals(email)) {
            throw new RuntimeException("Unauthorized to delete this property");
        }

        propertyRepository.delete(property);
    }

    public void uploadImages(UUID propertyId, List<MultipartFile> files, String ownerEmail) throws IOException {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new RuntimeException("Property not found"));

        if (!property.getOwner().getEmail().equals(ownerEmail)) {
            throw new RuntimeException("Unauthorized to upload images for this property");
        }

        if (files.size() > 10) {
            throw new RuntimeException("Maximum 10 images allowed");
        }

        boolean isFirst = property.getImages() == null || property.getImages().isEmpty();

        for (MultipartFile file : files) {
            String imageUrl = cloudinaryService.uploadImage(file);
            PropertyImage image = PropertyImage.builder()
                    .property(property)
                    .imageUrl(imageUrl)
                    .isPrimary(isFirst)
                    .build();
            propertyImageRepository.save(image);
            isFirst = false;
        }
    }

    public void verifyProperty(UUID id) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Property not found"));
        property.setVerified(true);
        propertyRepository.save(property);
    }

    public void deactivateProperty(UUID id) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Property not found"));
        property.setStatus(PropertyStatus.INACTIVE);
        propertyRepository.save(property);
    }

    public void setVacantSoon(UUID id, LocalDate availableDate) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Property not found"));
        property.setVacantSoon(true);
        property.setAvailableDate(availableDate);
        propertyRepository.save(property);
    }

    private PropertyResponse mapToResponse(Property property) {
        List<PropertyResponse.ImageDto> imageDtos = property.getImages() != null ? 
            property.getImages().stream()
                .map(img -> PropertyResponse.ImageDto.builder()
                        .id(img.getId())
                        .imageUrl(img.getImageUrl())
                        .isPrimary(img.isPrimary())
                        .build())
                .collect(Collectors.toList()) : List.of();

        return PropertyResponse.builder()
                .id(property.getId())
                .title(property.getTitle())
                .description(property.getDescription())
                .type(property.getType())
                .price(property.getPrice())
                .address(property.getAddress())
                .latitude(property.getLatitude())
                .longitude(property.getLongitude())
                .bedrooms(property.getBedrooms())
                .bathrooms(property.getBathrooms())
                .area(property.getArea())
                .amenities(property.getAmenities())
                .status(property.getStatus())
                .vacantSoon(property.isVacantSoon())
                .availableDate(property.getAvailableDate())
                .isVerified(property.isVerified())
                .createdAt(property.getCreatedAt())
                .images(imageDtos)
                .owner(PropertyResponse.OwnerDto.builder()
                        .id(property.getOwner().getId())
                        .name(property.getOwner().getName())
                        .phone(property.getOwner().getPhone())
                        .isVerified(property.getOwner().isVerified())
                        .build())
                .build();
    }
}
