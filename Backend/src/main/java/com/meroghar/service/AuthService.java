package com.meroghar.service;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import com.meroghar.dto.AuthResponse;
import com.meroghar.dto.GoogleAuthRequest;
import com.meroghar.dto.LoginRequest;
import com.meroghar.dto.OtpVerifyRequest;
import com.meroghar.dto.RegisterRequest;
import com.meroghar.dto.ResetPasswordRequest;
import com.meroghar.model.Otp;
import com.meroghar.model.User;
import com.meroghar.model.enums.Role;
import com.meroghar.repository.OtpRepository;
import com.meroghar.repository.UserRepository;
import com.meroghar.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.Optional;
import java.util.Random;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    @Value("${google.client-id}")
    private String googleClientId;

    private final UserRepository userRepository;
    private final OtpRepository otpRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final AuthenticationManager authenticationManager;
    private final EmailService emailService;
    private final SmsService smsService;

    /**
     * Registers a new user and sends an OTP for verification.
     */
    public void register(RegisterRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new RuntimeException("Email is already in use");
        }

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole())
                .isVerified(false)
                .isActive(true)
                .build();

        userRepository.save(user);
        generateAndSendOtp(user.getEmail());
    }

    /**
     * Generates a 6-digit OTP and sends it via email.
     */
    public void generateAndSendOtp(String email) {
        String otpCode = String.format("%06d", new Random().nextInt(999999));
        
        Otp otp = Otp.builder()
                .email(email)
                .otpCode(otpCode)
                .expiresAt(LocalDateTime.now().plusMinutes(10))
                .used(false)
                .build();

        otpRepository.save(otp);

        // Send Email
        try {
            emailService.sendSimpleEmail(email, "Mero Ghar Verification Code", 
                "Your OTP is: " + otpCode + ". It expires in 10 minutes.");
        } catch (Exception e) {
            System.err.println("Failed to send Email OTP: " + e.getMessage());
        }

        // Send SMS if phone is available
        userRepository.findByEmail(email).ifPresent(user -> {
            if (user.getPhone() != null && !user.getPhone().isEmpty()) {
                smsService.sendSms(user.getPhone(), "Your Mero Ghar verification code is: " + otpCode + ". Valid for 10 minutes.");
            }
        });
    }

    /**
     * Verifies the OTP and returns JWT tokens.
     */
    public AuthResponse verifyOtp(OtpVerifyRequest request) {
        Otp otp = otpRepository.findTopByEmailOrderByExpiresAtDesc(request.getEmail())
                .orElseThrow(() -> new RuntimeException("No OTP found for this email"));

        if (otp.isUsed() || otp.getExpiresAt().isBefore(LocalDateTime.now()) || !otp.getOtpCode().equals(request.getOtp())) {
            throw new RuntimeException("Invalid or expired OTP");
        }

        otp.setUsed(true);
        otpRepository.save(otp);

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setVerified(true);
        userRepository.save(user);

        return generateAuthResponse(user);
    }

    /**
     * Authenticates a user and returns JWT tokens.
     */
    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!user.isVerified()) {
            throw new RuntimeException("User email is not verified");
        }
        if (!user.isActive()) {
            throw new RuntimeException("User account is inactive");
        }

        return generateAuthResponse(user);
    }

    private AuthResponse generateAuthResponse(User user) {
        Authentication authentication = new UsernamePasswordAuthenticationToken(user.getEmail(), null, null);
        String accessToken = jwtTokenProvider.generateToken(authentication);
        String refreshToken = jwtTokenProvider.generateRefreshToken(user.getEmail());

        AuthResponse.UserDto userDto = AuthResponse.UserDto.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .kycStatus(user.getKycStatus() != null ? user.getKycStatus().name() : "NONE")
                .isVerified(user.isVerified())
                .esewaId(user.getEsewaId())
                .khaltiId(user.getKhaltiId())
                .build();

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .user(userDto)
                .build();
    }

    public void forgotPassword(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        generateAndSendOtp(user.getEmail());
    }

    public void resetPassword(ResetPasswordRequest request) {
        Otp otp = otpRepository.findTopByEmailOrderByExpiresAtDesc(request.getEmail())
                .orElseThrow(() -> new RuntimeException("No OTP found for this email"));
                
        if (otp.isUsed() || otp.getExpiresAt().isBefore(LocalDateTime.now()) || !otp.getOtpCode().equals(request.getOtp())) {
            throw new RuntimeException("Invalid or expired OTP");
        }

        otp.setUsed(true);
        otpRepository.save(otp);

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    /**
     * Authenticates a user via Google OAuth2 ID Token.
     */
    public AuthResponse googleLogin(GoogleAuthRequest request) {
        try {
            String email;
            String name;

            if ("mock_google_token".equals(request.getToken())) {
                // Mock Google Login for testing
                email = "mock.user@gmail.com";
                name = "Mock Google User";
            } else {
                GoogleIdTokenVerifier verifier = new GoogleIdTokenVerifier.Builder(new NetHttpTransport(), GsonFactory.getDefaultInstance())
                        .setAudience(Collections.singletonList(googleClientId))
                        .build();

                GoogleIdToken idToken = verifier.verify(request.getToken());
                if (idToken != null) {
                    GoogleIdToken.Payload payload = idToken.getPayload();
                    email = payload.getEmail();
                    name = (String) payload.get("name");
                } else {
                    throw new RuntimeException("Invalid Google ID token.");
                }
            }

            Optional<User> userOptional = userRepository.findByEmail(email);
            User user;

            if (userOptional.isPresent()) {
                user = userOptional.get();
            } else {
                // Register new user automatically
                user = User.builder()
                        .name(name)
                        .email(email)
                        .passwordHash(passwordEncoder.encode(UUID.randomUUID().toString())) // Random password
                        .role(Role.TENANT) // Default to TENANT
                        .isVerified(true) // Google accounts are implicitly verified
                        .isActive(true)
                        .build();
                user = userRepository.save(user);
            }

            String token = jwtTokenProvider.generateToken(new UsernamePasswordAuthenticationToken(user.getEmail(), null, null));

            return AuthResponse.builder()
                    .accessToken(token)
                    .user(AuthResponse.UserDto.builder()
                            .id(user.getId())
                            .name(user.getName())
                            .email(user.getEmail())
                            .role(user.getRole())
                            .kycStatus(user.getKycStatus() != null ? user.getKycStatus().name() : "NONE")
                            .isVerified(user.isVerified())
                            .esewaId(user.getEsewaId())
                            .khaltiId(user.getKhaltiId())
                            .build())
                    .build();
        } catch (Exception e) {
            throw new RuntimeException("Google authentication failed: " + e.getMessage(), e);
        }
    }

    public AuthResponse.UserDto getCurrentUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return AuthResponse.UserDto.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .kycStatus(user.getKycStatus() != null ? user.getKycStatus().name() : "NONE")
                .isVerified(user.isVerified())
                .esewaId(user.getEsewaId())
                .khaltiId(user.getKhaltiId())
                .build();
    }
}
