package com.careerlink.gateway.config;

import com.careerlink.common.security.JwtUtil;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class GatewayConfig {

    @Bean
    public JwtUtil jwtUtil() {
        return new JwtUtil();
    }
}
