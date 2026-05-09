package com.shop.ecommerce.service;

import com.shop.ecommerce.entity.RefreshToken;
import com.shop.ecommerce.entity.User;
import com.shop.ecommerce.repository.RefreshTokenRepository;
import com.shop.ecommerce.repository.UserRepository;
import com.shop.ecommerce.util.Constants;

import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;

import com.shop.ecommerce.exception.TokenRefreshException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RefreshTokenRepository refreshTokenRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    public User register(String email, String password, String firstName, String lastName, String phoneNumber) {
        User u = new User();
        u.setEmail(email);
        u.setFirstName(firstName);
        u.setLastName(lastName);
        u.setPasswordHash(passwordEncoder.encode(password));
        u.setPhoneNumber(phoneNumber);
        u.setRoles(Set.of("CUSTOMER"));
        return userRepository.save(u);
    }

    public User me(String token) {
        //retrieve email from token
        String email = jwtService.getEmailFromToken(token);
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    //admin register
    public User registerAdmin(String email, String password, String firstName, String lastName, String phoneNumber) {
        User u = new User();
        u.setEmail(email);
        u.setFirstName(firstName);
        u.setLastName(lastName);
        u.setPasswordHash(passwordEncoder.encode(password));
        u.setPhoneNumber(phoneNumber);
        u.setRoles(Set.of("ADMIN"));
        return userRepository.save(u);
    }

    public Map<String, String> login(String email, String password) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Invalid credentials"));

        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new RuntimeException("Invalid credentials");
        }

        String access = jwtService.generateAccessToken(user);
        String refresh = jwtService.generateRefreshToken(user);

        // Save refresh token
        RefreshToken rt = new RefreshToken();
        rt.setUser(user);
        rt.setToken(refresh);
        rt.setIssuedAt(Instant.now());
        rt.setExpiresAt(Instant.now().plusMillis(Constants.REFRESH_TOKEN_EXPIRATION_MILLIS));
        refreshTokenRepository.save(rt);

        Map<String, String> tokens = new HashMap<>();
        tokens.put("accessToken", access);
        tokens.put("refreshToken", refresh);
        return tokens;
    }

    public Map<String, String> refresh(String refreshToken) {
        try {
            jwtService.validateToken(refreshToken);
        } catch (ExpiredJwtException e) {
            throw new TokenRefreshException("Refresh token expired");
        } catch (JwtException e) {
            throw new TokenRefreshException("Refresh token invalid");
        }
        String email = jwtService.getEmailFromToken(refreshToken);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new TokenRefreshException("User not found for token"));

        RefreshToken stored = refreshTokenRepository.findByToken(refreshToken)
                .orElseThrow(() -> new TokenRefreshException("Refresh token not in database"));

        if (stored.isRevoked()) {
            throw new TokenRefreshException("Refresh token revoked");
        }
        if (stored.getExpiresAt().isBefore(Instant.now())) {
            throw new TokenRefreshException("Refresh token expired");
        }

        // Optionally: revoke old token and issue a new one (rotation)
        stored.setRevoked(true);
        refreshTokenRepository.save(stored);

        String newAccess = jwtService.generateAccessToken(user);
        String newRefresh = jwtService.generateRefreshToken(user);

        RefreshToken newRt = new RefreshToken();
        newRt.setUser(user);
        newRt.setToken(newRefresh);
        newRt.setIssuedAt(Instant.now());
        newRt.setExpiresAt(Instant.now().plusMillis(Constants.REFRESH_TOKEN_EXPIRATION_MILLIS));
        refreshTokenRepository.save(newRt);

        Map<String, String> result = new HashMap<>();
        result.put("accessToken", newAccess);
        result.put("refreshToken", newRefresh);
        return result;
    }

    public void logout(String refreshToken) {
        refreshTokenRepository.findByToken(refreshToken).ifPresent(rt -> {
            rt.setRevoked(true);
            refreshTokenRepository.save(rt);
        });
    }
}