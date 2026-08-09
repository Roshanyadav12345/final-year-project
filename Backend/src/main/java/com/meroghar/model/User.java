package com.meroghar.model;

import com.meroghar.model.enums.Role;
import com.meroghar.model.enums.KycStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    private String phone;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    @Builder.Default
    @Column(nullable = false)
    private boolean isVerified = false;

    @Enumerated(EnumType.STRING)
    @Column(name = "kyc_status", nullable = false)
    @Builder.Default
    private KycStatus kycStatus = KycStatus.NONE;

    @Column(name = "kyc_document_url")
    private String kycDocumentUrl;

    @Builder.Default
    @Column(nullable = false)
    private boolean isBanned = false;

    @OneToMany(mappedBy = "tenant")
    private List<Booking> bookings;

    @Builder.Default
    @Column(name = "is_active")
    private boolean isActive = true;

    @Column(name = "profile_image")
    private String profileImage;

    @Column(name = "esewa_id")
    private String esewaId;

    @Column(name = "khalti_id")
    private String khaltiId;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
