package com.workfolio.config;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http
            .csrf(csrf -> csrf.disable())

            .cors(cors -> {})

            .sessionManagement(session ->
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )

            .authorizeHttpRequests(auth -> auth

                // Public authentication APIs
                .requestMatchers(
                    "/api/auth/activate",
                    "/api/auth/login",
                    "/api/auth/forgot-password",
                    "/api/auth/reset-password"
                ).permitAll()

                // Admin APIs
                .requestMatchers("/api/admin/**")
                .hasRole("ADMIN")

                // Attendance APIs
                .requestMatchers("/api/attendance/**")
                .hasAnyRole("ADMIN", "EMPLOYEE")

                // Personal Details APIs
                .requestMatchers(HttpMethod.GET, "/api/personal-details/**")
                .hasAnyRole("ADMIN", "EMPLOYEE")

                .requestMatchers(HttpMethod.POST, "/api/personal-details/**")
                .hasRole("ADMIN")

                // Professional Details APIs
                .requestMatchers(HttpMethod.GET, "/api/professional/**")
                .hasAnyRole("ADMIN", "EMPLOYEE")

                .requestMatchers(HttpMethod.POST, "/api/professional/**")
                .hasRole("ADMIN")

                .requestMatchers(HttpMethod.PUT, "/api/professional/**")
                .hasRole("ADMIN")

                .requestMatchers(HttpMethod.DELETE, "/api/professional/**")
                .hasRole("ADMIN")

                // Employee Management APIs: Admin only
                .requestMatchers("/api/employees/**")
                .hasRole("ADMIN")

                // Project APIs
                .requestMatchers(HttpMethod.GET, "/api/projects/employee/**")
                .hasAnyRole("ADMIN", "EMPLOYEE")

                .requestMatchers("/api/projects/**")
                .hasRole("ADMIN")

                // Finance APIs
                .requestMatchers(HttpMethod.GET, "/api/finance/**")
                .hasAnyRole("ADMIN", "EMPLOYEE")

                .requestMatchers(HttpMethod.POST, "/api/finance/**")
                .hasRole("ADMIN")

                .requestMatchers(HttpMethod.PUT, "/api/finance/**")
                .hasRole("ADMIN")

                // Salary APIs: Admin only
                .requestMatchers("/api/salary/**")
                .hasRole("ADMIN")

                // Employee Leave APIs
                .requestMatchers(HttpMethod.POST, "/api/leaves/apply")
                .hasRole("EMPLOYEE")

                .requestMatchers(
                    HttpMethod.GET,
                    "/api/leaves/balance/*",
                    "/api/leaves/*"
                )
                .hasAnyRole("ADMIN", "EMPLOYEE")

                // Admin Leave Management APIs
                .requestMatchers("/api/leaves/admin/**")
                .hasRole("ADMIN")

                // Employee APIs
                .requestMatchers("/api/employee/**")
                .hasAnyRole("ADMIN", "EMPLOYEE")

                // All other APIs require authentication
                .anyRequest()
                .authenticated()
            )

            .addFilterBefore(
                jwtAuthenticationFilter,
                UsernamePasswordAuthenticationFilter.class
            );

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(
            List.of("http://localhost:5173")
        );

        configuration.setAllowedMethods(
            List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
        );

        configuration.setAllowedHeaders(
            List.of("Authorization", "Content-Type")
        );

        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source =
            new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }
}