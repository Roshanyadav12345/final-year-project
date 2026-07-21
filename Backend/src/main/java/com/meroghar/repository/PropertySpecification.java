package com.meroghar.repository;

import com.meroghar.model.Property;
import com.meroghar.model.enums.PropertyType;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;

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
}
