package com.workfolio.ems.employeemanagement.employee.controller;

import com.workfolio.ems.employeemanagement.employee.dto.EmployeePortalResponse;
import com.workfolio.ems.employeemanagement.employee.service.EmployeePortalService;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/employee/portal")
public class EmployeePortalController {

    private final EmployeePortalService employeePortalService;

    public EmployeePortalController(EmployeePortalService employeePortalService) {
        this.employeePortalService = employeePortalService;
    }

    @GetMapping("/core")
    public ResponseEntity<EmployeePortalResponse.Core> getCoreInformation(
            Authentication authentication) {
        return ResponseEntity.ok(
                employeePortalService.getCoreInformation(authentication.getName()));
    }

    @GetMapping("/employment-history")
    public ResponseEntity<EmployeePortalResponse.EmploymentHistoryView> getEmploymentHistory(
            Authentication authentication) {
        return ResponseEntity.ok(
                employeePortalService.getEmploymentHistory(authentication.getName()));
    }

    @GetMapping("/finance")
    public ResponseEntity<EmployeePortalResponse.Finance> getFinanceDetails(
            Authentication authentication) {
        return ResponseEntity.of(
                employeePortalService.getFinanceDetails(authentication.getName()));
    }

    @GetMapping("/salary-structures")
    public ResponseEntity<List<EmployeePortalResponse.SalaryStructure>> getSalaryStructures(
            Authentication authentication) {
        return ResponseEntity.ok(
                employeePortalService.getSalaryStructures(authentication.getName()));
    }

    @GetMapping("/salary-components")
    public ResponseEntity<List<EmployeePortalResponse.SalaryComponent>> getSalaryComponents(
            Authentication authentication) {
        return ResponseEntity.ok(
                employeePortalService.getSalaryComponents(authentication.getName()));
    }

    @GetMapping("/projects")
    public ResponseEntity<List<EmployeePortalResponse.ProjectAssignment>> getProjects(
            Authentication authentication) {
        return ResponseEntity.ok(
                employeePortalService.getProjects(authentication.getName()));
    }
}
