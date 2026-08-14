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
            seedDummyData();
            log.info("Database seeding completed successfully.");
        } else {
            log.info("Database already contains seeded admin. Skipping seeding.");
        }
    }

    @Transactional
    public void seedDummyData() {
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

        // 2. Create Inspector
        User inspector = User.builder()
                .name("Property Inspector")
                .email("inspector@meroghar.com")
                .passwordHash(passwordEncoder.encode("inspector123"))
                .role(Role.INSPECTOR)
                .isVerified(true)
                .isActive(true)
                .phone("9800000002")
                .build();
        userRepository.save(inspector);

        // 3. Create Owners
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
                .title("Beautiful 3BHK Flat in Budhanilkantha")
                .description("South-facing 3BHK flat on the 1st floor with 24 hours Melamchi water supply and reserve tank. 13ft pitched road access. Perfect for a family. Peaceful environment.")
                .address("Budhanilkantha, Kathmandu")
                .price(new BigDecimal("199"))
                .type(PropertyType.APARTMENT)
                .status(PropertyStatus.AVAILABLE)
                .bedrooms(3)
                .bathrooms(2)
                .area(new BigDecimal("1200.0"))
                .amenities(List.of("Parking", "24hr Water", "Balcony", "South-facing", "Reserve Tank"))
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
                .title("2BHK Apartment in Jhamsikhel")
                .description("Fully furnished 2BHK apartment in the heart of Jhamsikhel. Access to 20ft pitched road. Close to top restaurants, cafes, and international schools. Dedicated car parking.")
                .address("Jhamsikhel, Lalitpur")
                .price(new BigDecimal("150"))
                .type(PropertyType.APARTMENT)
                .status(PropertyStatus.AVAILABLE)
                .bedrooms(2)
                .bathrooms(2)
                .area(new BigDecimal("1000.0"))
                .amenities(List.of("Furnished", "Car Parking", "Elevator", "Backup Power"))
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
                .title("Spacious 2.5 Storey House in Lakeside")
                .description("Newly built 2.5 storey house built on 4 Aana land. Serene view of Phewa Lake. Boring water facility available. Ideal for opening a guest house or for large families.")
                .address("Lakeside, Pokhara")
                .price(new BigDecimal("190"))
                .type(PropertyType.HOUSE)
                .status(PropertyStatus.AVAILABLE)
                .bedrooms(6)
                .bathrooms(4)
                .area(new BigDecimal("1369.0"))
                .amenities(List.of("Lake View", "Balcony", "Boring Water", "Garden"))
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
                .title("Commercial Shutter in Durbarmarg")
                .description("Prime location commercial shutter perfect for high-end retail, boutique, or corporate office. High foot traffic and great visibility. 15ft frontage.")
                .address("Durbarmarg, Kathmandu")
                .price(new BigDecimal("185"))
                .type(PropertyType.COMMERCIAL)
                .status(PropertyStatus.AVAILABLE)
                .bedrooms(0)
                .bathrooms(1)
                .area(new BigDecimal("800.0"))
                .amenities(List.of("Parking", "Main Road Touch", "Security", "Shutter"))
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
                .title("Luxury Bungalow in Bhaisepati")
                .description("A peaceful and premium bungalow built on 1 Ropani land in the VIP VIP area of Bhaisepati. Servant quarter, modular kitchen, and huge parking space for 4 cars.")
                .address("Bhaisepati, Lalitpur")
                .price(new BigDecimal("195"))
                .type(PropertyType.HOUSE)
                .status(PropertyStatus.AVAILABLE)
                .bedrooms(5)
                .bathrooms(5)
                .area(new BigDecimal("5476.0"))
                .amenities(List.of("Garden", "4 Car Parking", "Servant Quarter", "Modular Kitchen"))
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
                .title("1BHK Room for Rent in Thamel")
                .description("Compact and vibrant 1BHK room set right in the tourist hub of Thamel. Shared bathroom, top floor access. Ideal for students or singles.")
                .address("Thamel, Kathmandu")
                .price(new BigDecimal("99"))
                .type(PropertyType.ROOM)
                .status(PropertyStatus.AVAILABLE)
                .bedrooms(1)
                .bathrooms(1)
                .area(new BigDecimal("350.0"))
                .amenities(List.of("Water Supply", "City Center", "Rooftop Access"))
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
                .title("Premium Penthouse in Sanepa")
                .description("Top-floor penthouse with panoramic views of the Kathmandu valley. High-end finishing, parquet flooring, 24/7 security, and power backup.")
                .address("Sanepa, Lalitpur")
                .price(new BigDecimal("199"))
                .type(PropertyType.APARTMENT)
                .status(PropertyStatus.AVAILABLE)
                .bedrooms(3)
                .bathrooms(3)
                .area(new BigDecimal("2400.0"))
                .amenities(List.of("Rooftop Terrace", "Power Backup", "Security", "Parquet Flooring"))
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
                .description("Well-maintained 2-bedroom flat at a highly accessible location, just 5 mins walk from Koteshwor Chowk. Bike parking available. No water problem.")
                .address("Koteshwor, Kathmandu")
                .price(new BigDecimal("120"))
                .type(PropertyType.APARTMENT)
                .status(PropertyStatus.AVAILABLE)
                .bedrooms(2)
                .bathrooms(1)
                .area(new BigDecimal("700.0"))
                .amenities(List.of("Water Supply", "Bike Parking", "Main Road Access"))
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
                .description("Escape the city pollution with this stunning 3BHK house nestled in the greenery of Godawari. Built on 8 Aana land. Fresh air and mountain views guaranteed.")
                .address("Godawari, Lalitpur")
                .price(new BigDecimal("175"))
                .type(PropertyType.HOUSE)
                .status(PropertyStatus.AVAILABLE)
                .bedrooms(3)
                .bathrooms(3)
                .area(new BigDecimal("2738.0"))
                .amenities(List.of("Large Garden", "Mountain View", "Peaceful Area", "Water Supply"))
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
                .title("Double Commercial Shutter in New Road")
                .description("Highly sought-after double commercial shutter in the busiest commercial hub of Kathmandu. Ideal for electronics, wholesale, or clothing stores.")
                .address("New Road, Kathmandu")
                .price(new BigDecimal("199"))
                .type(PropertyType.COMMERCIAL)
                .status(PropertyStatus.AVAILABLE)
                .bedrooms(0)
                .bathrooms(1)
                .area(new BigDecimal("600.0"))
                .amenities(List.of("High Foot Traffic", "Double Shutter", "Wholesale Hub"))
                .vacantSoon(false)
                .isVerified(false)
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
