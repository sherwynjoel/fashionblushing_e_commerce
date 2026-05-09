package com.shop.ecommerce.util;

public class Constants {
    public static final long ACCESS_TOKEN_EXPIRATION_MILLIS = 60 * 60 * 1000; // 15 min
    public static final long REFRESH_TOKEN_EXPIRATION_MILLIS = 7 * 24 * 60 * 60 * 1000; // 7 days
    public static final String JWT_ISSUER = "myshop-api";
}