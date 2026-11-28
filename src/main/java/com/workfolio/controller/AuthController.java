
package com.workfolio.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.workfolio.dto.ActivateAccountRequest;
import com.workfolio.dto.LoginRequest;
import com.workfolio.dto.LoginResponse;
import com.workfolio.dto.ForgotPasswordRequest;
import com.workfolio.dto.ResetPasswordRequest;
import com.workfolio.service.AuthService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    // Employee Account Activation API
    @PostMapping("/activate")
    public ResponseEntity<String> activateAccount(
            @Valid @RequestBody ActivateAccountRequest request) {

        String response = authService.activateAccount(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // Employee and Admin Login API
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @Valid @RequestBody LoginRequest request) {

        LoginResponse response = authService.login(request);

        return ResponseEntity.ok(response);
    }

    // Forgot Password API
    @PostMapping("/forgot-password")
    public ResponseEntity<String> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request) {

        String response = authService.forgotPassword(request);

        return ResponseEntity.ok(response);
    }

    // Reset Password API
    @PostMapping("/reset-password")
    public ResponseEntity<String> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request) {

        String response = authService.resetPassword(request);

        return ResponseEntity.ok(response);
    }
}
