package com.shop.ecommerce.repository;

import com.shop.ecommerce.entity.PasswordResetToken;
import com.shop.ecommerce.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.Optional;

public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {
    
    @Query("SELECT pt FROM PasswordResetToken pt WHERE pt.token = :token AND pt.expiresAt > :now AND pt.used = false")
    Optional<PasswordResetToken> findValidToken(@Param("token") String token, @Param("now") Instant now);
    
    @Query("SELECT pt FROM PasswordResetToken pt WHERE pt.token = :token")
    Optional<PasswordResetToken> findByToken(@Param("token") String token);
    
    @Query("SELECT COUNT(pt) FROM PasswordResetToken pt WHERE pt.user = :user AND pt.expiresAt > :now AND pt.used = false")
    long countActiveTokensForUser(@Param("user") User user, @Param("now") Instant now);
    
    @Modifying
    @Query("UPDATE PasswordResetToken pt SET pt.used = true WHERE pt.token = :token")
    void markTokenAsUsed(@Param("token") String token);
    
    @Modifying
    @Query("DELETE FROM PasswordResetToken pt WHERE pt.expiresAt < :now OR pt.used = true")
    void deleteExpiredTokens(@Param("now") Instant now);
}

