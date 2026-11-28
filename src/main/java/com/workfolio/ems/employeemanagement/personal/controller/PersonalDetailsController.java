package com.workfolio.ems.employeemanagement.personal.controller;

import com.workfolio.ems.employeemanagement.personal.dto.PersonalDetailsRequest;
import com.workfolio.ems.employeemanagement.personal.dto.PersonalDetailsResponse;
import com.workfolio.ems.employeemanagement.personal.entity.PersonalDetails;
import com.workfolio.ems.employeemanagement.personal.service.PersonalDetailsService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/personal-details")
public class PersonalDetailsController {

    private final PersonalDetailsService personalDetailsService;

    public PersonalDetailsController(PersonalDetailsService personalDetailsService) {
        this.personalDetailsService = personalDetailsService;
    }

    @PostMapping
    public ResponseEntity<PersonalDetailsResponse> saveOrUpdatePersonalDetails(
            @Valid @RequestBody PersonalDetailsRequest request) {
        PersonalDetails savedDetails = personalDetailsService.saveOrUpdatePersonalDetails(request);
        return ResponseEntity.ok(PersonalDetailsResponse.from(savedDetails));
    }

    @GetMapping("/{employeeId}")
    public ResponseEntity<PersonalDetailsResponse> getPersonalDetailsByEmployeeId(
            @PathVariable Long employeeId) {
        PersonalDetails personalDetails =
                personalDetailsService.getPersonalDetailsByEmployeeId(employeeId);
        return ResponseEntity.status(HttpStatus.OK)
                .body(PersonalDetailsResponse.from(personalDetails));
    }

    @GetMapping("/me")
    public ResponseEntity<PersonalDetailsResponse> getMyPersonalDetails(
            Authentication authentication) {
        PersonalDetails personalDetails =
                personalDetailsService.getOwnPersonalDetails(authentication.getName());
        return ResponseEntity.ok(PersonalDetailsResponse.from(personalDetails));
    }
}

