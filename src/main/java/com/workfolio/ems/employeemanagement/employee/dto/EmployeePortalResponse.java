package com.workfolio.ems.employeemanagement.employee.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public final class EmployeePortalResponse {

    private EmployeePortalResponse() {
    }

    public record Core(
            Long employeeId,
            String fullName,
            String companyEmail,
            LocalDate dateOfJoining,
            boolean active) {
    }

    public record EmploymentHistoryView(
            CurrentEmployment currentEmployment,
            List<PreviousEmployment> previousEmployment) {
    }

    public record CurrentEmployment(
            String companyEmail,
            LocalDate dateOfJoining,
            String designation,
            String department,
            String officePhone,
            String city,
            String pinCode,
            String officeAddress,
            String reportingManager) {
    }

    public record PreviousEmployment(
            String companyName,
            String designation,
            LocalDate joiningDate,
            LocalDate endDate) {
    }

    public record Finance(
            String panNumber,
            String aadhaarNumber,
            String bankName,
            String bankBranch,
            String accountNumber,
            String ifscCode) {
    }

    public record SalaryStructure(
            Long id,
            BigDecimal annualCtc,
            LocalDate effectiveFrom,
            LocalDate effectiveTo,
            String status) {
    }

    public record SalaryComponent(
            Long salaryStructureId,
            String componentName,
            String componentType,
            BigDecimal annualAmount) {
    }

    public record ProjectAssignment(
            Long id,
            String projectCode,
            String clientName,
            LocalDate startDate,
            LocalDate endDate,
            String tasks,
            String responsibilities,
            Integer progress) {
    }
}
