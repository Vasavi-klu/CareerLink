package com.careerlink.application.security;

import com.careerlink.common.dto.UserContext;
import com.careerlink.common.security.JwtUtil;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class JwtAuthFilter extends OncePerRequestFilter {

    @Autowired
    private JwtUtil jwtUtil;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        String authHeader = request.getHeader("Authorization");
        String token = null;

        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            token = authHeader.substring(7);
        }

        if (token != null && jwtUtil.validateToken(token)) {
            UserContext userContext = jwtUtil.extractUserContext(token);
            request.setAttribute("userId", userContext.getUserId());
            request.setAttribute("username", userContext.getUsername());
            request.setAttribute("role", userContext.getRole());
            request.setAttribute("email", userContext.getEmail());
        }

        filterChain.doFilter(request, response);
    }
}
