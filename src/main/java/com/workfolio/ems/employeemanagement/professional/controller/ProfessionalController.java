
package com.workfolio.ems.employeemanagement.professional.controller;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.workfolio.ems.employeemanagement.professional.entity.EmploymentHistory;
import com.workfolio.ems.employeemanagement.professional.entity.ProfessionalDetails;
import com.workfolio.ems.employeemanagement.professional.service.ProfessionalService;

@RestController
@RequestMapping("/api/professional")
@CrossOrigin(origins = "http://localhost:5173")
public class ProfessionalController {

    private final ProfessionalService professionalService;

    public ProfessionalController(ProfessionalService professionalService) {
        this.professionalService = professionalService;
    }


    @GetMapping("/{employeeId}")
    public ResponseEntity<ProfessionalDetails> getProfessionalDetails(
            @PathVariable Long employeeId) {

        return ResponseEntity.ok(
                professionalService.getProfessionalDetails(employeeId));
    }

    @GetMapping("/me")
    public ResponseEntity<ProfessionalDetails> getMyProfessionalDetails(
            Authentication authentication) {
        return ResponseEntity.ok(
                professionalService.getOwnProfessionalDetails(authentication.getName()));
    }


    @PostMapping("/{employeeId}")
    public ResponseEntity<ProfessionalDetails> saveProfessionalDetails(
            @PathVariable Long employeeId,
            @Valid @RequestBody ProfessionalDetails details) {

        details.setEmployeeId(employeeId);

        ProfessionalDetails saved =
                professionalService.saveProfessionalDetails(details);

        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }


    @PutMapping("/{employeeId}")
    public ResponseEntity<ProfessionalDetails> updateProfessionalDetails(
            @PathVariable Long employeeId,
            @Valid @RequestBody ProfessionalDetails details) {

        ProfessionalDetails existing =
                professionalService.getProfessionalDetails(employeeId);

        existing.setOfficePhone(details.getOfficePhone());
        existing.setCity(details.getCity());
        existing.setPinCode(details.getPinCode());
        existing.setOfficeAddress(details.getOfficeAddress());

        existing.setReportingManager(details.getReportingManager());
        existing.setHrName(details.getHrName());

        existing.setDesignation(details.getDesignation());
        existing.setDepartment(details.getDepartment());

        ProfessionalDetails updated =
                professionalService.saveProfessionalDetails(existing);

        return ResponseEntity.ok(updated);
    }


    @PostMapping("/{employeeId}/employment-history")
    public ResponseEntity<EmploymentHistory> addEmploymentHistory(
            @PathVariable Long employeeId,
            @Valid @RequestBody EmploymentHistory history) {

        EmploymentHistory saved =
                professionalService.addEmploymentHistory(employeeId, history);

        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }


    @GetMapping("/{employeeId}/employment-history")
    public ResponseEntity<List<EmploymentHistory>> getEmploymentHistory(
            @PathVariable Long employeeId) {

        return ResponseEntity.ok(
                professionalService.getEmploymentHistory(employeeId));
    }


    @PutMapping("/{employeeId}/employment-history/{historyId}/designation")
    public ResponseEntity<EmploymentHistory> updateEmploymentHistoryDesignation(
            @PathVariable Long employeeId,
            @PathVariable Long historyId,
            @RequestParam String designation) {

        return ResponseEntity.ok(professionalService.updateEmploymentHistoryDesignation(
                employeeId, historyId, designation));
    }


    @DeleteMapping("/{employeeId}/employment-history/{historyId}")
    public ResponseEntity<Void> deleteEmploymentHistory(
            @PathVariable Long employeeId,
            @PathVariable Long historyId) {

        professionalService.deleteEmploymentHistory(employeeId, historyId);

        return ResponseEntity.noContent().build();
    }
}

