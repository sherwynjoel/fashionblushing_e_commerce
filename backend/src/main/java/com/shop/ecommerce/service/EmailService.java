package com.shop.ecommerce.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {
    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);
    private final JavaMailSender mailSender;

    @Value("${app.frontend.url:https://www.fashionblushing.in}")
    private String frontendUrl;

    @Value("${spring.mail.username}")
    private String fromEmail;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendPasswordResetEmail(String email, String token, String firstName) {
        try {
            if (mailSender == null) {
                logger.error("JavaMailSender is not configured. Cannot send password reset email to: {}", email);
                return;
            }
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(email);
            message.setSubject("Password Reset Request");
            message.setText(buildPasswordResetEmailBody(firstName, token));
            mailSender.send(message);
            logger.info("Password reset email sent successfully to: {}", email);
        } catch (Exception e) {
            logger.error("Failed to send password reset email to: {}", email, e);
            throw new RuntimeException("Failed to send password reset email", e);
        }
    }

    public void sendPasswordResetConfirmationEmail(String email, String firstName) {
        try {
            if (mailSender == null) {
                logger.error("JavaMailSender is not configured. Cannot send confirmation email to: {}", email);
                return;
            }
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(email);
            message.setSubject("Password Reset Successful");
            message.setText(buildPasswordResetConfirmationEmailBody(firstName));
            mailSender.send(message);
            logger.info("Password reset confirmation email sent successfully to: {}", email);
        } catch (Exception e) {
            logger.error("Failed to send password reset confirmation email to: {}", email, e);
            throw new RuntimeException("Failed to send password reset confirmation email", e);
        }
    }

    private String buildPasswordResetEmailBody(String firstName, String token) {
        String resetUrl = frontendUrl + "/reset-password?token=" + token;
        return String.format(
            "Dear %s,\n\n" +
            "You have requested to reset your password. Please click on the link below:\n\n" +
            "%s\n\n" +
            "This link will expire in 24 hours.\n\n" +
            "If you did not request a password reset, please ignore this email.\n\n" +
            "Best regards,\n" +
            "Fashion Blush Team",
            firstName != null ? firstName : "Customer",
            resetUrl
        );
    }

    private String buildPasswordResetConfirmationEmailBody(String firstName) {
        return String.format(
            "Dear %s,\n\n" +
            "Your password has been successfully reset.\n\n" +
            "If you did not make this change, please contact us immediately.\n\n" +
            "Best regards,\n" +
            "Fashion Blush Team",
            firstName != null ? firstName : "Customer"
        );
    }
}
