package com.shop.ecommerce.config;

import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Configuration
public class RazorpayConfig {

    private static final Logger logger = LoggerFactory.getLogger(RazorpayConfig.class);

    @Value("${razorpay.key.id:}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret:}")
    private String razorpayKeySecret;

    @Bean
    public RazorpayClient razorpayClient() throws RazorpayException {
        logger.info("Initializing RazorpayClient with Key ID: {}", razorpayKeyId);
        if (razorpayKeyId == null || razorpayKeyId.isEmpty()) {
            throw new IllegalArgumentException("Razorpay Key ID is not configured");
        }
        if (razorpayKeySecret == null || razorpayKeySecret.isEmpty()) {
            throw new IllegalArgumentException("Razorpay Key Secret is not configured");
        }
        return new RazorpayClient(razorpayKeyId, razorpayKeySecret);
    }
}
