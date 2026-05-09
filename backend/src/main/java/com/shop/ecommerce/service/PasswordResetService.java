/*
 * Decompiled with CFR 0.152.
 * 
 * Could not load the following classes:
 *  com.shop.ecommerce.dto.PasswordResetResponse
 *  com.shop.ecommerce.entity.PasswordResetToken
 *  com.shop.ecommerce.entity.User
 *  com.shop.ecommerce.repository.PasswordResetTokenRepository
 *  com.shop.ecommerce.repository.UserRepository
 *  com.shop.ecommerce.service.EmailService
 *  com.shop.ecommerce.service.PasswordResetService
 *  org.slf4j.Logger
 *  org.slf4j.LoggerFactory
 *  org.springframework.beans.factory.annotation.Autowired
 *  org.springframework.security.crypto.password.PasswordEncoder
 *  org.springframework.stereotype.Service
 *  org.springframework.transaction.annotation.Transactional
 */
package com.shop.ecommerce.service;

import com.shop.ecommerce.dto.PasswordResetResponse;
import com.shop.ecommerce.entity.PasswordResetToken;
import com.shop.ecommerce.entity.User;
import com.shop.ecommerce.repository.PasswordResetTokenRepository;
import com.shop.ecommerce.repository.UserRepository;
import com.shop.ecommerce.service.EmailService;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PasswordResetService {
    private static final Logger logger = LoggerFactory.getLogger(PasswordResetService.class);
    private static final int TOKEN_LENGTH = 32;
    private static final int TOKEN_EXPIRY_HOURS = 24;
    private static final int MAX_ACTIVE_TOKENS_PER_USER = 3;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private PasswordResetTokenRepository passwordResetTokenRepository;
    @Autowired
    private EmailService emailService;
    @Autowired
    private PasswordEncoder passwordEncoder;
    private final SecureRandom secureRandom = new SecureRandom();

    @Transactional
    public PasswordResetResponse requestPasswordReset(String email) {
        try {
            Optional<User> userOpt = this.userRepository.findByEmail(email);
            if (userOpt.isEmpty()) {
                logger.info("Password reset requested for non-existent email: {}", (Object)email);
                return new PasswordResetResponse("If an account with this email exists, a password reset link has been sent.", true);
            }
            User user = userOpt.get();
            long activeTokenCount = this.passwordResetTokenRepository.countActiveTokensForUser(user, Instant.now());
            if (activeTokenCount >= MAX_ACTIVE_TOKENS_PER_USER) {
                logger.warn("User {} has too many active password reset tokens", (Object)email);
                return new PasswordResetResponse("Too many password reset requests. Please wait before requesting another.", false);
            }
            String token = this.generateSecureToken();
            PasswordResetToken resetToken = new PasswordResetToken(token, user, Instant.now().plusSeconds(TOKEN_EXPIRY_HOURS * 3600L));
            this.passwordResetTokenRepository.save(resetToken);
            this.emailService.sendPasswordResetEmail(user.getEmail(), token, user.getFirstName());
            logger.info("Password reset token created for user: {}", (Object)email);
            return new PasswordResetResponse("If an account with this email exists, a password reset link has been sent.", true);
        }
        catch (Exception e) {
            logger.error("Error processing password reset request for email: {}", (Object)email, (Object)e);
            return new PasswordResetResponse("An error occurred while processing your request. Please try again later.", false);
        }
    }

    public PasswordResetResponse validateResetToken(String token) {
        try {
            // Clean and decode the token
            String cleanedToken = cleanToken(token);
            logger.info("Validating token (original length: {}, cleaned length: {})", token != null ? token.length() : 0, cleanedToken != null ? cleanedToken.length() : 0);
            
            Optional<PasswordResetToken> tokenOpt = this.passwordResetTokenRepository.findValidToken(cleanedToken, Instant.now());
            if (tokenOpt.isEmpty()) {
                logger.warn("Invalid or expired password reset token. Token length: {}, First 10 chars: {}", 
                    cleanedToken != null ? cleanedToken.length() : 0, 
                    cleanedToken != null && cleanedToken.length() > 10 ? cleanedToken.substring(0, 10) : cleanedToken);
                // Try to find the token in database to see if it exists but is expired or used
                Optional<PasswordResetToken> anyTokenOpt = this.passwordResetTokenRepository.findByToken(cleanedToken);
                if (anyTokenOpt.isPresent()) {
                    PasswordResetToken foundToken = anyTokenOpt.get();
                    logger.warn("Token found but invalid. Expired: {}, Used: {}, ExpiresAt: {}", 
                        foundToken.getExpiresAt().isBefore(Instant.now()),
                        foundToken.isUsed(),
                        foundToken.getExpiresAt());
                }
                return new PasswordResetResponse("Invalid or expired reset token.", false);
            }
            logger.info("Token is valid for user: {}", tokenOpt.get().getUser().getEmail());
            return new PasswordResetResponse("Token is valid.", true);
        }
        catch (Exception e) {
            logger.error("Error validating password reset token", (Throwable)e);
            return new PasswordResetResponse("An error occurred while validating the token.", false);
        }
    }

    @Transactional
    public PasswordResetResponse resetPassword(String token, String newPassword) {
        try {
            // Validate password
            if (newPassword == null || newPassword.trim().isEmpty()) {
                logger.warn("Empty password provided for reset");
                return new PasswordResetResponse("Password cannot be empty.", false);
            }
            if (newPassword.length() < 8) {
                logger.warn("Password too short: {} characters", newPassword.length());
                return new PasswordResetResponse("Password must be at least 8 characters long.", false);
            }
            
            // Clean and decode the token
            String cleanedToken = cleanToken(token);
            logger.info("Resetting password with token (cleaned length: {})", cleanedToken != null ? cleanedToken.length() : 0);
            
            Optional<PasswordResetToken> tokenOpt = this.passwordResetTokenRepository.findValidToken(cleanedToken, Instant.now());
            if (tokenOpt.isEmpty()) {
                logger.warn("Invalid or expired password reset token");
                return new PasswordResetResponse("Invalid or expired reset token.", false);
            }
            PasswordResetToken resetToken = tokenOpt.get();
            User user = resetToken.getUser();
            user.setPasswordHash(this.passwordEncoder.encode((CharSequence)newPassword));
            this.userRepository.save(user);
            this.passwordResetTokenRepository.markTokenAsUsed(cleanedToken);
            this.emailService.sendPasswordResetConfirmationEmail(user.getEmail(), user.getFirstName());
            logger.info("Password reset successfully for user: {}", (Object)user.getEmail());
            return new PasswordResetResponse("Password has been reset successfully.", true);
        }
        catch (Exception e) {
            logger.error("Error resetting password for token", (Throwable)e);
            return new PasswordResetResponse("An error occurred while resetting your password. Please try again.", false);
        }
    }

    @Transactional
    public void cleanupExpiredTokens() {
        try {
            this.passwordResetTokenRepository.deleteExpiredTokens(Instant.now());
            logger.info("Cleaned up expired password reset tokens");
        }
        catch (Exception e) {
            logger.error("Error cleaning up expired tokens", (Throwable)e);
        }
    }

    private String generateSecureToken() {
        byte[] randomBytes = new byte[TOKEN_LENGTH];
        this.secureRandom.nextBytes(randomBytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);
    }

    /**
     * Cleans and normalizes a token from URL parameters.
     * Handles URL decoding, trimming, and whitespace removal.
     */
    private String cleanToken(String token) {
        if (token == null) {
            return null;
        }
        // Trim whitespace
        String cleaned = token.trim();
        // Try URL decoding (in case it was double-encoded)
        try {
            cleaned = URLDecoder.decode(cleaned, StandardCharsets.UTF_8);
        } catch (Exception e) {
            // If decoding fails, use the original token
            logger.debug("Token URL decoding failed, using original token");
        }
        // Final trim after decoding
        return cleaned.trim();
    }
}

