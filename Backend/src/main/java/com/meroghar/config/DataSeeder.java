package com.meroghar.config;

import com.meroghar.model.Property;
import com.meroghar.model.PropertyImage;
import com.meroghar.model.User;
import com.meroghar.model.Review;
import com.meroghar.model.enums.PropertyStatus;
import com.meroghar.model.enums.PropertyType;
import com.meroghar.model.enums.Role;
import com.meroghar.repository.PropertyRepository;
import com.meroghar.repository.ReviewRepository;
import com.meroghar.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PropertyRepository propertyRepository;
    private final ReviewRepository reviewRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        if (userRepository.findByEmail("admin@meroghar.com").isEmpty()) {
            log.info("Admin user not found. Seeding initial data...");
            seedUsersAndProperties();
            log.info("Database seeding completed successfully.");
        } else {
            log.info("Database already contains seeded admin. Skipping seeding.");
        }

        // Without an inspector nobody can verify a listing, and no listing can go
        // live. Seeded separately so existing databases pick one up too.
        seedInspector();
    }

    private void seedInspector() {
        if (userRepository.findByEmail("inspector@meroghar.com").isPresent()) return;

        userRepository.save(User.builder()
                .name("Bikash Thapa")
                .email("inspector@meroghar.com")
                .passwordHash(passwordEncoder.encode("inspector123"))
                .role(Role.INSPECTOR)
                .isVerified(true)
                .isActive(true)
                .phone("9800000005")
                .build());
        log.info("Seeded inspector account inspector@meroghar.com");
    }

    private void seedUsersAndProperties() {
        // 1. Create Super Admin
        User admin = User.builder()
                .name("Super Admin")
                .email("admin@meroghar.com")
                .passwordHash(passwordEncoder.encode("admin123"))
                .role(Role.SUPER_ADMIN)
                .isVerified(true)
                .isActive(true)
                .phone("9800000001")
                .build();
        userRepository.save(admin);

        // 2. Create Owners
        User owner1 = User.builder()
                .name("Ram Sharma")
                .email("owner1@meroghar.com")
                .passwordHash(passwordEncoder.encode("owner123"))
                .role(Role.OWNER)
                .isVerified(true)
                .isActive(true)
                .phone("9800000002")
                .build();
        owner1 = userRepository.save(owner1);

        User owner2 = User.builder()
                .name("Sita Gurung")
                .email("owner2@meroghar.com")
                .passwordHash(passwordEncoder.encode("owner123"))
                .role(Role.OWNER)
                .isVerified(true)
                .isActive(true)
                .phone("9800000003")
                .build();
        owner2 = userRepository.save(owner2);

        // 3. Create Tenants
        User tenant1 = User.builder()
                .name("Hari Karki")
                .email("tenant1@meroghar.com")
                .passwordHash(passwordEncoder.encode("tenant123"))
                .role(Role.TENANT)
                .isVerified(true)
                .isActive(true)
                .phone("9800000004")
                .build();
        userRepository.save(tenant1);

        // 4. Create Properties
        List<Property> properties = new ArrayList<>();

        // Property 1
        Property p1 = Property.builder()
                .title("Luxury Villa in Budhanilkantha")
                .description("A stunning 5-bedroom villa with a beautiful garden, swimming pool, and modern amenities. Perfect for a large family looking for peace and luxury.")
                .address("Budhanilkantha, Kathmandu")
                .price(new BigDecimal("150000"))
                .type(PropertyType.HOUSE)
                .status(PropertyStatus.AVAILABLE)
                .bedrooms(5)
                .bathrooms(4)
                .area(new BigDecimal("4500.0"))
                .amenities(List.of("Parking", "Garden", "Swimming Pool", "Air Conditioning", "Security"))
                .vacantSoon(false)
                .isVerified(true)
                .owner(owner1)
                .build();
        p1.setImages(List.of(
                PropertyImage.builder().imageUrl("https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80").property(p1).build(),
                PropertyImage.builder().imageUrl("https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80").property(p1).build()
        ));
        properties.add(p1);

        // Property 2
        Property p2 = Property.builder()
                .title("Modern Apartment in Jhamsikhel")
                .description("Fully furnished 3-bedroom apartment in the heart of Jhamsikhel. Close to top restaurants, cafes, and international schools.")
                .address("Jhamsikhel, Lalitpur")
                .price(new BigDecimal("80000"))
                .type(PropertyType.APARTMENT)
                .status(PropertyStatus.AVAILABLE)
                .bedrooms(3)
                .bathrooms(2)
                .area(new BigDecimal("1200.0"))
                .amenities(List.of("Furnished", "Gym", "Elevator", "Backup Power"))
                .vacantSoon(true)
                .isVerified(true)
                .owner(owner2)
                .build();
        p2.setImages(List.of(
                PropertyImage.builder().imageUrl("https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80").property(p2).build()
        ));
        properties.add(p2);

        // Property 3
        Property p3 = Property.builder()
                .title("Cozy Flat in Lakeside")
                .description("Enjoy the serene view of Phewa Lake from this beautifully decorated 2-bedroom flat. Ideal for remote workers and small families.")
                .address("Lakeside, Pokhara")
                .price(new BigDecimal("45000"))
                .type(PropertyType.APARTMENT)
                .status(PropertyStatus.AVAILABLE)
                .bedrooms(2)
                .bathrooms(1)
                .area(new BigDecimal("900.0"))
                .amenities(List.of("Lake View", "Balcony", "WiFi", "Furnished"))
                .vacantSoon(false)
                .isVerified(true)
                .owner(owner1)
                .build();
        p3.setImages(List.of(
                PropertyImage.builder().imageUrl("https://images.unsplash.com/photo-1502672260266-1c1cd2cb94bd?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80").property(p3).build()
        ));
        properties.add(p3);

        // Property 4
        Property p4 = Property.builder()
                .title("Spacious Commercial Space in Durbarmarg")
                .description("Prime location commercial space perfect for high-end retail or corporate offices. High foot traffic and great visibility.")
                .address("Durbarmarg, Kathmandu")
                
                .price(new BigDecimal("350000"))
                .type(PropertyType.COMMERCIAL)
                .status(PropertyStatus.AVAILABLE)
                .bedrooms(0)
                .bathrooms(2)
                .area(new BigDecimal("2500.0"))
                .amenities(List.of("Parking", "Elevator", "Security", "Central AC"))
                .vacantSoon(false)
                .isVerified(true)
                .owner(owner2)
                .build();
        p4.setImages(List.of(
                PropertyImage.builder().imageUrl("https://images.unsplash.com/photo-1497366216548-37526070297c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80").property(p4).build()
        ));
        properties.add(p4);

        // Property 5
        Property p5 = Property.builder()
                .title("Family House in Bhaisepati")
                .description("A peaceful and well-built 4-bedroom house located in the serene neighborhood of Bhaisepati. Perfect for families seeking a quiet environment.")
                .address("Bhaisepati, Lalitpur")
                .price(new BigDecimal("120000"))
                .type(PropertyType.HOUSE)
                .status(PropertyStatus.AVAILABLE)
                .bedrooms(4)
                .bathrooms(3)
                .area(new BigDecimal("2200.0"))
                .amenities(List.of("Garden", "Parking", "Balcony", "Water Supply"))
                .vacantSoon(true)
                .isVerified(true)
                .owner(owner1)
                .build();
        p5.setImages(List.of(
                PropertyImage.builder().imageUrl("https://images.unsplash.com/photo-1512917774080-9991f1c4c750?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80").property(p5).build()
        ));
        properties.add(p5);

        // Property 6
        Property p6 = Property.builder()
                .title("Studio Apartment in Thamel")
                .description("Compact and vibrant studio apartment right in the tourist hub of Thamel. Ideal for singles or expats.")
                .address("Thamel, Kathmandu")
                
                .price(new BigDecimal("35000"))
                .type(PropertyType.ROOM)
                .status(PropertyStatus.AVAILABLE)
                .bedrooms(1)
                .bathrooms(1)
                .area(new BigDecimal("400.0"))
                .amenities(List.of("Furnished", "WiFi", "City Center"))
                .vacantSoon(false)
                .isVerified(true)
                .owner(owner2)
                .build();
        p6.setImages(List.of(
                PropertyImage.builder().imageUrl("https://images.unsplash.com/photo-1536376072261-38c75010e6c9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80").property(p6).build()
        ));
        properties.add(p6);

        // Property 7
        Property p7 = Property.builder()
                .title("Luxurious Penthouse in Sanepa")
                .description("Top-floor penthouse with panoramic views of the Kathmandu valley and surrounding mountains. High-end finishing throughout.")
                .address("Sanepa, Lalitpur")
                .price(new BigDecimal("200000"))
                .type(PropertyType.APARTMENT)
                .status(PropertyStatus.AVAILABLE)
                .bedrooms(3)
                .bathrooms(3)
                .area(new BigDecimal("2800.0"))
                .amenities(List.of("Rooftop Terrace", "Gym", "Swimming Pool", "Smart Home"))
                .vacantSoon(false)
                .isVerified(true)
                .owner(owner1)
                .build();
        p7.setImages(List.of(
                PropertyImage.builder().imageUrl("https://images.unsplash.com/photo-1502672023488-70e25813eb80?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80").property(p7).build()
        ));
        properties.add(p7);

        // Property 8
        Property p8 = Property.builder()
                .title("Affordable 2BHK Flat in Koteshwor")
                .description("Well-maintained 2-bedroom flat at a highly accessible location. Perfect for small families and working professionals.")
                .address("Koteshwor, Kathmandu")
                
                .price(new BigDecimal("25000"))
                .type(PropertyType.APARTMENT)
                .status(PropertyStatus.AVAILABLE)
                .bedrooms(2)
                .bathrooms(1)
                .area(new BigDecimal("800.0"))
                .amenities(List.of("Water Supply", "Parking"))
                .vacantSoon(true)
                .isVerified(true)
                .owner(owner2)
                .build();
        p8.setImages(List.of(
                PropertyImage.builder().imageUrl("https://images.unsplash.com/photo-1502005097973-1547b74bdba6?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80").property(p8).build()
        ));
        properties.add(p8);

        // Property 9
        Property p9 = Property.builder()
                .title("Peaceful Retreat House in Godawari")
                .description("Escape the city pollution with this stunning house nestled in the greenery of Godawari. Fresh air and mountain views guaranteed.")
                .address("Godawari, Lalitpur")
                .price(new BigDecimal("90000"))
                .type(PropertyType.HOUSE)
                .status(PropertyStatus.AVAILABLE)
                .bedrooms(3)
                .bathrooms(3)
                .area(new BigDecimal("1800.0"))
                .amenities(List.of("Large Garden", "Mountain View", "Fireplace"))
                .vacantSoon(false)
                .isVerified(true)
                .owner(owner1)
                .build();
        p9.setImages(List.of(
                PropertyImage.builder().imageUrl("https://images.unsplash.com/photo-1510798831971-661eb04b3739?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80").property(p9).build()
        ));
        properties.add(p9);

        // Property 10
        Property p10 = Property.builder()
                .title("Prime Retail Space in New Road")
                .description("Highly sought-after retail space in the busiest commercial hub of Kathmandu. Ideal for electronics or clothing stores.")
                .address("New Road, Kathmandu")
                
                .price(new BigDecimal("500000"))
                .type(PropertyType.COMMERCIAL)
                .status(PropertyStatus.AVAILABLE)
                .bedrooms(0)
                .bathrooms(1)
                .area(new BigDecimal("1500.0"))
                .amenities(List.of("High Foot Traffic", "Storefront", "Security"))
                .vacantSoon(false)
                .isVerified(true)
                .owner(owner2)
                .build();
        p10.setImages(List.of(
                PropertyImage.builder().imageUrl("https://images.unsplash.com/photo-1555529771-835f59bfc50c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80").property(p10).build()
        ));
        properties.add(p10);

        propertyRepository.saveAll(properties);

        // 5. Create Reviews
        List<Review> reviews = new ArrayList<>();
        reviews.add(Review.builder().property(p1).tenant(tenant1).rating(5).comment("Absolutely loved my stay here! Highly recommend.").build());
        reviews.add(Review.builder().property(p2).tenant(tenant1).rating(4).comment("Great place but a bit noisy in the morning.").build());
        reviews.add(Review.builder().property(p1).tenant(tenant1).rating(5).comment("Best house in Budhanilkantha hands down!").build());
        reviews.add(Review.builder().property(p3).tenant(tenant1).rating(4).comment("The view was nice, house is clean.").build());
        
        reviewRepository.saveAll(reviews);
    }
}
