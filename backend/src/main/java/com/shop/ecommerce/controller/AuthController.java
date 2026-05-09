package com.shop.ecommerce.controller;

import com.shop.ecommerce.dto.AuthRequest;
import com.shop.ecommerce.dto.AuthResponse;
import com.shop.ecommerce.dto.ForgotPasswordRequest;
import com.shop.ecommerce.dto.PasswordResetResponse;
import com.shop.ecommerce.dto.RefreshTokenRequest;
import com.shop.ecommerce.dto.RegisterRequest;
import com.shop.ecommerce.dto.ResetPasswordRequest;
import com.shop.ecommerce.dto.ValidateTokenRequest;
import com.shop.ecommerce.entity.User;
import com.shop.ecommerce.service.AuthService;
import com.shop.ecommerce.service.PasswordResetService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService authService;
    private final PasswordResetService passwordResetService;

    public AuthController(AuthService authService, PasswordResetService passwordResetService) {
        this.authService = authService;
        this.passwordResetService = passwordResetService;
    }
    @PostMapping("/admin/register")
    public ResponseEntity<?> registerAdmin(@RequestBody RegisterRequest req) {
        authService.registerAdmin(req.getEmail(), req.getPassword(), req.getFirstName(), req.getLastName(), req.getPhoneNumber());
        return ResponseEntity.ok("Admin registered");
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest req) {
        authService.register(req.getEmail(), req.getPassword(), req.getFirstName(), req.getLastName(), req.getPhoneNumber());
        return ResponseEntity.ok("User registered");
    }

    @GetMapping("/me")
    public ResponseEntity<User> me(@RequestBody String email) {
        return ResponseEntity.ok(authService.me(email));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody AuthRequest req) {
        var tokens = authService.login(req.getEmail(), req.getPassword());
        AuthResponse resp = new AuthResponse(tokens.get("accessToken"), tokens.get("refreshToken"));
        return ResponseEntity.ok(resp);
    }

    @PostMapping("/refresh")
    public ResponseEntity<AuthResponse> refresh(@RequestBody RefreshTokenRequest req) {
        var tokens = authService.refresh(req.getRefreshToken());
        AuthResponse resp = new AuthResponse(tokens.get("accessToken"), tokens.get("refreshToken"));
        return ResponseEntity.ok(resp);
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(@RequestBody String refreshToken) {
        authService.logout(refreshToken);
        return ResponseEntity.ok("Logged out");
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<PasswordResetResponse> forgotPassword(@RequestBody ForgotPasswordRequest request) {
        PasswordResetResponse response = passwordResetService.requestPasswordReset(request.getEmail());
        if (response.isSuccess()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PostMapping("/reset-password")
    public ResponseEntity<PasswordResetResponse> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        PasswordResetResponse response = passwordResetService.resetPassword(request.getToken(), request.getNewPassword());
        if (response.isSuccess()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.badRequest().body(response);
        }
    }

    @GetMapping("/validate-reset-token")
    public ResponseEntity<PasswordResetResponse> validateResetToken(@RequestParam String token) {
        PasswordResetResponse response = passwordResetService.validateResetToken(token);
        if (response.isSuccess()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PostMapping("/validate-reset-token")
    public ResponseEntity<PasswordResetResponse> validateResetTokenPost(@RequestBody ValidateTokenRequest request) {
        PasswordResetResponse response = passwordResetService.validateResetToken(request.getToken());
        if (response.isSuccess()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.badRequest().body(response);
        }
    }
}