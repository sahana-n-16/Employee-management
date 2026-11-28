
package com.workfolio.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.workfolio.dto.RegisterRequest;
import com.workfolio.service.AdminService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    // Create another Admin account
    @PostMapping("/create-admin")
    public ResponseEntity<String> createAdmin(
            @Valid @RequestBody RegisterRequest request) {

        String response = adminService.createAdmin(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }
}
