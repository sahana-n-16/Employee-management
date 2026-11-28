
package com.workfolio.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.net.URLEncoder;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import com.workfolio.config.JwtService;
import com.workfolio.dto.LoginRequest;
import com.workfolio.dto.LoginResponse;
import com.workfolio.dto.ActivateAccountRequest;
import com.workfolio.dto.ForgotPasswordRequest;
import com.workfolio.dto.ResetPasswordRequest;
import com.workfolio.entity.User;
import com.workfolio.entity.EmployeeInvitation;
import com.workfolio.enums.Role;
import com.workfolio.repository.UserRepository;
import com.workfolio.repository.EmployeeInvitationRepository;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final EmployeeInvitationRepository invitationRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final JavaMailSender mailSender;

    @Value("${app.password-reset-url}")
    private String passwordResetUrl;

    private final SecureRandom secureRandom = new SecureRandom();

    /** Creates a hashed activation invitation using the existing Workfolio login flow. */
    @Transactional
    public void inviteEmployee(String fullName, String companyEmail, String employmentId) {
        String normalizedEmail = companyEmail.trim();
        String normalizedEmploymentId = employmentId.trim();

        if (userRepository.existsByCompanyEmail(normalizedEmail)
                || userRepository.existsByEmploymentId(normalizedEmploymentId)) {
            throw new IllegalArgumentException("An account already exists for this employee");
        }

        Optional<EmployeeInvitation> invitationByEmail = invitationRepository
                .findByCompanyEmail(normalizedEmail);
        Optional<EmployeeInvitation> invitationByEmploymentId = invitationRepository
                .findByEmploymentId(normalizedEmploymentId);

        if (invitationByEmail.isPresent()
                && !invitationByEmail.get().getEmploymentId().equals(normalizedEmploymentId)) {
            throw new IllegalArgumentException("An invitation already exists for this company email");
        }
        if (invitationByEmploymentId.isPresent()
                && !invitationByEmploymentId.get().getCompanyEmail().equalsIgnoreCase(normalizedEmail)) {
            throw new IllegalArgumentException("An invitation already exists for this employment ID");
        }

        EmployeeInvitation invitation = invitationByEmail
                .or(() -> invitationByEmploymentId)
                .orElseGet(EmployeeInvitation::new);
        if (invitation.isUsed()) {
            throw new IllegalArgumentException("This employee invitation has already been used");
        }

        String invitationCode = generateResetToken();
        invitation.setFullName(fullName.trim());
        invitation.setCompanyEmail(normalizedEmail);
        invitation.setEmploymentId(normalizedEmploymentId);
        invitation.setInvitationCodeHash(hashToken(invitationCode));
        invitation.setExpiresAt(LocalDateTime.now().plusDays(7));
        invitation.setUsed(false);
        invitationRepository.save(invitation);

        if (!TransactionSynchronizationManager.isActualTransactionActive()) {
            throw new IllegalStateException("Employee invitations require an active transaction");
        }

        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                try {
                    SimpleMailMessage message = new SimpleMailMessage();
                    message.setTo(normalizedEmail);
                    message.setSubject("Welcome to Workfolio | Activate Your Employee Account");
                    message.setText("Hello " + fullName.trim() + ",\n\n"
                            + "Your Workfolio employee account is ready. Use this activation code to set your password:\n\n"
                            + invitationCode + "\n\n"
                            + "The code expires in 7 days. If you did not expect this message, contact your administrator.\n\n"
                            + "Workfolio Team");
                    mailSender.send(message);
                } catch (Exception exception) {
                    System.err.println("Employee activation email delivery failed for employment ID: "
                            + normalizedEmploymentId);
                }
            }
        });
    }

    public AuthService(UserRepository userRepository,
                       EmployeeInvitationRepository invitationRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService,
                       JavaMailSender mailSender) {

        this.userRepository = userRepository;
        this.invitationRepository = invitationRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.mailSender = mailSender;
    }

    // Employee Account Activation
    @Transactional
    public String activateAccount(ActivateAccountRequest request) {

        String email = request.getCompanyEmail().trim();

        if (userRepository.existsByCompanyEmail(email)) {
            throw new IllegalArgumentException(
                    "This company email is already registered"
            );
        }

        EmployeeInvitation invitation = invitationRepository
                .findByCompanyEmail(email)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Invalid company email or invitation code"
                ));

        // Check whether invitation has already been used
        if (invitation.isUsed()) {
            throw new IllegalArgumentException(
                    "This invitation has already been used"
            );
        }

        // Check invitation expiry
        if (invitation.getExpiresAt() == null
                || invitation.getExpiresAt().isBefore(LocalDateTime.now())) {

            throw new IllegalArgumentException(
                    "Invitation code has expired"
            );
        }

        // Verify invitation code using SHA-256
        String enteredCodeHash = hashToken(request.getInvitationCode());

        if (!MessageDigest.isEqual(
                enteredCodeHash.getBytes(StandardCharsets.UTF_8),
                invitation.getInvitationCodeHash()
                        .getBytes(StandardCharsets.UTF_8))) {

            throw new IllegalArgumentException(
                    "Invalid company email or invitation code"
            );
        }

        if (userRepository.existsByEmploymentId(
                invitation.getEmploymentId())) {

            throw new IllegalArgumentException(
                    "Employment ID already exists"
            );
        }

        // Create employee account
        User user = new User();

        user.setFullName(invitation.getFullName());
        user.setCompanyEmail(invitation.getCompanyEmail());
        user.setEmploymentId(invitation.getEmploymentId());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.EMPLOYEE);

        userRepository.save(user);

        // Mark invitation as used
        invitation.setUsed(true);
        invitationRepository.save(invitation);

        return "Employee account activated successfully";
    }

    // Employee and Admin Login
    public LoginResponse login(LoginRequest request) {

        String identifier = request.getIdentifier().trim();

        Optional<User> optionalUser;

        if (identifier.contains("@")) {
            optionalUser = userRepository.findByCompanyEmail(identifier);
        } else {
            optionalUser = userRepository.findByEmploymentId(identifier);
        }

        User user = optionalUser.orElseThrow(() ->
                new IllegalArgumentException("Invalid credentials"));

        boolean passwordMatches = passwordEncoder.matches(
                request.getPassword(),
                user.getPassword()
        );

        if (!passwordMatches) {
            throw new IllegalArgumentException("Invalid credentials");
        }

        // Generate JWT token after successful login
        String token = jwtService.generateToken(user.getCompanyEmail());

        return new LoginResponse(
                user.getId(),
                user.getFullName(),
                user.getCompanyEmail(),
                user.getEmploymentId(),
                user.getRole(),
                token
        );
    }

    // Generate a secure random reset token
    private String generateResetToken() {

        byte[] randomBytes = new byte[32];

        secureRandom.nextBytes(randomBytes);

        return Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(randomBytes);
    }

    // Convert token into SHA-256 hash
    private String hashToken(String token) {

        try {

            MessageDigest digest =
                    MessageDigest.getInstance("SHA-256");

            byte[] hashedBytes = digest.digest(
                    token.getBytes(StandardCharsets.UTF_8)
            );

            return HexFormat.of().formatHex(hashedBytes);

        } catch (NoSuchAlgorithmException exception) {

            throw new IllegalStateException(
                    "Unable to hash token",
                    exception
            );
        }
    }

    // Forgot Password
    @Transactional
    public String forgotPassword(ForgotPasswordRequest request) {

        String email = request.getCompanyEmail().trim();

        Optional<User> optionalUser =
                userRepository.findByCompanyEmail(email);

        // Same response whether the email exists or not
        if (optionalUser.isEmpty()) {
            return "If the account exists, a password reset link will be sent.";
        }

        User user = optionalUser.get();

        // Generate original token
        String resetToken = generateResetToken();

        // Store only the token hash
        user.setPasswordResetTokenHash(hashToken(resetToken));

        // Token expires after 15 minutes
        user.setPasswordResetTokenExpiry(
                Instant.now().plusSeconds(15 * 60)
        );

        userRepository.save(user);

        // Create reset link
        String resetLink = passwordResetUrl
                + "?token="
                + URLEncoder.encode(
                        resetToken,
                        StandardCharsets.UTF_8
                );

        // Prepare email
        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo(user.getCompanyEmail());

        message.setSubject("Workfolio - Password Reset");

        message.setText(
                "Hello " + user.getFullName() + ",\n\n"
                + "We received a request to reset your Workfolio password.\n\n"
                + "Click the link below to reset your password:\n\n"
                + resetLink + "\n\n"
                + "This link will expire in 15 minutes.\n\n"
                + "If you did not request this, please ignore this email.\n\n"
                + "Regards,\n"
                + "Workfolio Team"
        );

        // Send email
        mailSender.send(message);

        return "If the account exists, a password reset link will be sent.";
    }

    // Reset Password
    @Transactional
    public String resetPassword(ResetPasswordRequest request) {

        String tokenHash = hashToken(request.getToken());

        User user = userRepository
                .findByPasswordResetTokenHash(tokenHash)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Invalid or expired password reset link"
                        )
                );

        // Check token expiry
        if (user.getPasswordResetTokenExpiry() == null
                || user.getPasswordResetTokenExpiry()
                       .isBefore(Instant.now())) {

            throw new IllegalArgumentException(
                    "Invalid or expired password reset link"
            );
        }

        // Update password using BCrypt
        user.setPassword(
                passwordEncoder.encode(request.getNewPassword())
        );

        // Clear token after successful reset
        user.setPasswordResetTokenHash(null);
        user.setPasswordResetTokenExpiry(null);

        userRepository.save(user);

        return "Password reset successfully";
    }
}
