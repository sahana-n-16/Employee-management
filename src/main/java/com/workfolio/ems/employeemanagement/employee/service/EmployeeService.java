
package com.workfolio.ems.employeemanagement.employee.service;

import com.workfolio.ems.employeemanagement.employee.dto.AddEmployeeRequest;
import com.workfolio.ems.employeemanagement.employee.entity.Employee;
import com.workfolio.ems.employeemanagement.employee.repository.EmployeeRepository;
import com.workfolio.ems.employeemanagement.personal.entity.PersonalDetails;
import com.workfolio.ems.employeemanagement.personal.repository.PersonalDetailsRepository;
import com.workfolio.ems.employeemanagement.professional.entity.ProfessionalDetails;
import com.workfolio.ems.employeemanagement.professional.repository.ProfessionalRepository;
import com.workfolio.service.AuthService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.time.LocalDateTime;

@Service
public class EmployeeService {

    @Autowired
    private EmployeeRepository employeeRepo;

    @Autowired
    private PersonalDetailsRepository personalRepo;

    @Autowired
    private ProfessionalRepository professionalRepo;

    @Autowired
    private AuthService authService;


    public Long getNextEmployeeId() {
        return employeeRepo.findAll().stream()
                .mapToLong(Employee::getId)
                .max()
                .orElse(0L) + 1L;
    }


    public Employee getEmployeeById(Long id) {
        return employeeRepo.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Employee not found with ID: " + id));
    }


    public List<Employee> getAllEmployees() {
        return employeeRepo.findAll();
    }

    @Transactional
    public Employee setEmployeeActive(Long id, boolean active) {
        Employee employee = employeeRepo.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Employee not found with ID: " + id));

        if (!active && employee.isActive()) {
            employee.setRemovedAt(LocalDateTime.now());
        } else if (active && !employee.isActive()) {
            LocalDateTime removedAt = employee.getRemovedAt();

            if (removedAt != null
                    && removedAt.isBefore(
                            LocalDateTime.now().minusDays(30))) {
                throw new IllegalStateException(
                        "The 30-day restore period has ended. This employee remains in history.");
            }

            employee.setRemovedAt(null);
        }

        employee.setActive(active);
        return employeeRepo.save(employee);
    }


    @Transactional
    public String addEmployee(AddEmployeeRequest req) {

        if (employeeRepo.existsByCompanyEmail(req.getCompanyEmail())) {
            throw new IllegalArgumentException(
                    "Company Email already exists: " + req.getCompanyEmail());
        }

        validatePersonalDetails(req.getPersonalDetails());

        Employee employee = new Employee();

        employee.setFullName(req.getFullName().trim());

        employee.setCompanyEmail(req.getCompanyEmail().trim());

        employee.setDateOfJoining(req.getDateOfJoining());

        employee = employeeRepo.save(employee);

        PersonalDetails personal = req.getPersonalDetails();

        personal.setEmployeeId(employee.getId());

        personalRepo.save(personal);

        ProfessionalDetails professional = req.getProfessionalDetails();

        professional.setEmployeeId(employee.getId());

        professional.setCompanyEmail(req.getCompanyEmail().trim());

        professional.setDateOfJoining(req.getDateOfJoining());

        professionalRepo.save(professional);

        authService.inviteEmployee(
                employee.getFullName(),
                employee.getCompanyEmail(),
                String.valueOf(employee.getId()));


        return "Employee added successfully with Employee ID: "
                + employee.getId()
                + ". Activation invitation email requested.";
    }


    @Transactional
    public Employee updateEmployee(Long id, Employee updatedEmployee) {

        Employee existingEmployee = employeeRepo.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Employee not found with ID: " + id));


        if (updatedEmployee.getFullName() == null
                || updatedEmployee.getFullName().trim().isEmpty()) {
            throw new IllegalArgumentException("Full Name is required");
        }


        if (updatedEmployee.getCompanyEmail() == null
                || updatedEmployee.getCompanyEmail().trim().isEmpty()) {
            throw new IllegalArgumentException("Company Email is required");
        }


        boolean emailExists = employeeRepo.findAll().stream()
                .anyMatch(employee ->
                        !employee.getId().equals(id)
                        && employee.getCompanyEmail().equalsIgnoreCase(
                                updatedEmployee.getCompanyEmail().trim()));

        if (emailExists) {
            throw new IllegalArgumentException(
                    "Company Email already exists");
        }


        existingEmployee.setFullName(
                updatedEmployee.getFullName().trim());

        existingEmployee.setCompanyEmail(
                updatedEmployee.getCompanyEmail().trim());

        existingEmployee.setDateOfJoining(
                updatedEmployee.getDateOfJoining());

        return employeeRepo.save(existingEmployee);
    }


    private void validatePersonalDetails(PersonalDetails p) {

        if (p == null) {
            throw new IllegalArgumentException(
                    "Personal Details are required");
        }

        if (p.getDateOfBirth() == null) {
            throw new IllegalArgumentException(
                    "Date of Birth is required");
        }

        if (isBlank(p.getGender())) {
            throw new IllegalArgumentException(
                    "Gender is required");
        }

        if (isBlank(p.getMobileNumber())
                || !p.getMobileNumber().matches("\\d{10}")) {
            throw new IllegalArgumentException(
                    "Mobile Number must be 10 digits");
        }

        if (isBlank(p.getPersonalEmail())) {
            throw new IllegalArgumentException(
                    "Personal Email is required");
        }

        if (isBlank(p.getCurrentAddressLine1())
                || isBlank(p.getCurrentCity())) {
            throw new IllegalArgumentException(
                    "Current Address Line 1 and City are required");
        }

        if (isBlank(p.getCurrentPinCode())
                || !p.getCurrentPinCode().matches("\\d{6}")) {
            throw new IllegalArgumentException(
                    "Current PIN Code must be 6 digits");
        }

        if (isBlank(p.getPermanentAddressLine1())
                || isBlank(p.getPermanentCity())) {
            throw new IllegalArgumentException(
                    "Permanent Address Line 1 and City are required");
        }

        if (isBlank(p.getPermanentPinCode())
                || !p.getPermanentPinCode().matches("\\d{6}")) {
            throw new IllegalArgumentException(
                    "Permanent PIN Code must be 6 digits");
        }

        if (isBlank(p.getEmergencyContactName())
                || isBlank(p.getEmergencyContactMobile())
                || !p.getEmergencyContactMobile().matches("\\d{10}")) {
            throw new IllegalArgumentException(
                    "Emergency Contact Name and 10-digit Mobile are required");
        }
    }


    private boolean isBlank(String val) {
        return val == null || val.trim().isEmpty();
    }
}

