package com.meroghar.service;

import com.meroghar.dto.AuthResponse;
import com.meroghar.dto.LoginRequest;
import com.meroghar.dto.OtpVerifyRequest;
import com.meroghar.dto.RegisterRequest;
import com.meroghar.dto.ResetPasswordRequest;
import com.meroghar.model.Otp;
import com.meroghar.model.User;
import com.meroghar.repository.OtpRepository;
import com.meroghar.repository.UserRepository;
import com.meroghar.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Random;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final OtpRepository otpRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final AuthenticationManager authenticationManager;
    private final EmailService emailService;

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

        emailService.sendSimpleEmail(
                email,
                "Mero Ghar - Verification Code",
                "Your verification code is: " + otpCode + ". It will expire in 10 minutes."
        );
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
}
