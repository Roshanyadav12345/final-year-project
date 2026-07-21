package com.meroghar.repository;

import com.meroghar.model.Property;
import com.meroghar.model.enums.PropertyType;
import org.springframework.data.jpa.domain.Specification;

import jakarta.persistence.criteria.Predicate;
import java.math.BigDecimal;
import java.util.List;

public class PropertySpecification {

    public static Specification<Property> hasType(PropertyType type) {
        return (root, query, cb) -> type == null ? null : cb.equal(root.get("type"), type);
    }

    public static Specification<Property> hasMinPrice(BigDecimal minPrice) {
        return (root, query, cb) -> minPrice == null ? null : cb.greaterThanOrEqualTo(root.get("price"), minPrice);
    }

    public static Specification<Property> hasMaxPrice(BigDecimal maxPrice) {
        return (root, query, cb) -> maxPrice == null ? null : cb.lessThanOrEqualTo(root.get("price"), maxPrice);
    }

    public static Specification<Property> hasBedrooms(Integer bedrooms) {
        return (root, query, cb) -> bedrooms == null ? null : cb.greaterThanOrEqualTo(root.get("bedrooms"), bedrooms);
    }

    public static Specification<Property> hasBathrooms(Integer bathrooms) {
        return (root, query, cb) -> bathrooms == null ? null : cb.greaterThanOrEqualTo(root.get("bathrooms"), bathrooms);
    }

    public static Specification<Property> cityContains(String city) {
        return (root, query, cb) -> city == null || city.isEmpty() ? null : cb.like(cb.lower(root.get("address")), "%" + city.toLowerCase() + "%");
    }

    public static Specification<Property> isVacantSoon(Boolean vacantSoon) {
        return (root, query, cb) -> {
            if (vacantSoon == null || !vacantSoon) return null;
            return cb.isTrue(root.get("vacantSoon"));
        };
    }

    public static Specification<Property> hasAmenities(List<String> amenities) {
        return (root, query, cb) -> {
            if (amenities == null || amenities.isEmpty()) return null;
            // Since it's a JSON column, we use string 'like' for each amenity. 
            // In a production DB like Postgres we could use JSONB functions, 
            // but for MySQL/H2 compatibility with JPA Criteria, LIKE on the cast string is easiest.
            Predicate[] predicates = amenities.stream()
                .map(amenity -> cb.like(root.get("amenities").as(String.class), "%\"" + amenity + "\"%"))
                .toArray(Predicate[]::new);
            
            return cb.and(predicates); // Require ALL specified amenities (AND logic)
        };
    }
}
