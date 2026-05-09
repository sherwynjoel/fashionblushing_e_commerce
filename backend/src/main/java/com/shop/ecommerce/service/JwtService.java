package com.shop.ecommerce.service;

import com.shop.ecommerce.entity.User;
import com.shop.ecommerce.util.Constants;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import jakarta.annotation.PostConstruct;

import java.nio.file.Files;
import java.nio.file.Paths;
import java.security.KeyFactory;
import java.security.PrivateKey;
import java.security.PublicKey;
import java.security.spec.PKCS8EncodedKeySpec;
import java.security.spec.X509EncodedKeySpec;
import java.util.Base64;
import java.util.Date;

@Service
public class JwtService {
    private static final org.slf4j.Logger logger = org.slf4j.LoggerFactory.getLogger(JwtService.class);

    private PrivateKey privateKey;
    private PublicKey publicKey;

    @Value("${spring.security.jwt.private-key}")
    private String privateKeyPath;

    @Value("${spring.security.jwt.public-key}")
    private String publicKeyPath;

    @PostConstruct
    public void init() throws Exception {
        // Load private key (PKCS8)
        String privatePem = new String(Files.readAllBytes(Paths.get(privateKeyPath)))
                .replace("-----BEGIN PRIVATE KEY-----", "")
                .replace("-----END PRIVATE KEY-----", "")
                .replaceAll("\\s+", "");
        byte[] privateBytes = Base64.getDecoder().decode(privatePem);
        PKCS8EncodedKeySpec keySpec = new PKCS8EncodedKeySpec(privateBytes);
        privateKey = KeyFactory.getInstance("RSA").generatePrivate(keySpec);

        // Print Private Key
        String privateKeyBase64 = Base64.getEncoder().encodeToString(privateKey.getEncoded());
        System.out.println("Private Key (Base64):\n" + privateKeyBase64);

        // Load public key (X509)
        String publicPem = new String(Files.readAllBytes(Paths.get(publicKeyPath)))
                .replace("-----BEGIN PUBLIC KEY-----", "")
                .replace("-----END PUBLIC KEY-----", "")
                .replaceAll("\\s+", "");
        byte[] publicBytes = Base64.getDecoder().decode(publicPem);
        X509EncodedKeySpec pubSpec = new X509EncodedKeySpec(publicBytes);
        publicKey = KeyFactory.getInstance("RSA").generatePublic(pubSpec);

        // Print Public Key
        String publicKeyBase64 = Base64.getEncoder().encodeToString(publicKey.getEncoded());
        System.out.println("Public Key (Base64):\n" + publicKeyBase64);
    }

    public String generateAccessToken(User user) {
        long nowMillis = System.currentTimeMillis();
        Date now = new Date(nowMillis);
        Date exp = new Date(nowMillis + Constants.ACCESS_TOKEN_EXPIRATION_MILLIS);

        return Jwts.builder()
                .subject(user.getEmail())
                .issuer(Constants.JWT_ISSUER)
                .issuedAt(now)
                .expiration(exp)
                .claim("roles", user.getRoles())
                .signWith(privateKey) // RSA signing - algorithm detected from key type
                .compact();
    }

    public String generateRefreshToken(User user) {
        long nowMillis = System.currentTimeMillis();
        Date now = new Date(nowMillis);
        Date exp = new Date(nowMillis + Constants.REFRESH_TOKEN_EXPIRATION_MILLIS);

        return Jwts.builder()
                .subject(user.getEmail())
                .issuer(Constants.JWT_ISSUER)
                .issuedAt(now)
                .expiration(exp)
                .signWith(privateKey) // RSA signing - algorithm detected from key type
                .compact();
    }

    public boolean validateToken(String token) {
        try {
            Jwts.parser()
                .verifyWith(publicKey) // ✅ verify using public key
                .build()
                .parseSignedClaims(token);
            logger.info("JWT token is valid");
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            logger.error("Invalid JWT token: {}", e.getMessage());
            return false;
        }
    }

    public String getEmailFromToken(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(publicKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
        return claims.getSubject();
    }
}