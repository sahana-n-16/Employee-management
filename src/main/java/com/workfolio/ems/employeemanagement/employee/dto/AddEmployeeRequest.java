package com.workfolio.ems.employeemanagement.employee.dto;

import com.workfolio.ems.employeemanagement.personal.entity.PersonalDetails;
import com.workfolio.ems.employeemanagement.professional.entity.ProfessionalDetails;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public class AddEmployeeRequest {

    @NotBlank(message = "Full Name is required")
    private String fullName;

    @NotBlank(message = "Company Email is required")
    @Email(message = "Enter a valid Company Email")
    private String companyEmail;

    @NotNull(message = "Date of Joining is required")
    private LocalDate dateOfJoining;

    @NotNull(message = "Personal Details are required")
    @Valid
    private PersonalDetails personalDetails;

    @NotNull(message = "Professional Details are required")
    @Valid
    private ProfessionalDetails professionalDetails;



    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getCompanyEmail() {
        return companyEmail;
    }

    public void setCompanyEmail(String companyEmail) {
        this.companyEmail = companyEmail;
    }

    public LocalDate getDateOfJoining() {
        return dateOfJoining;
    }

    public void setDateOfJoining(LocalDate dateOfJoining) {
        this.dateOfJoining = dateOfJoining;
    }

    public PersonalDetails getPersonalDetails() {
        return personalDetails;
    }

    public void setPersonalDetails(PersonalDetails personalDetails) {
        this.personalDetails = personalDetails;
    }

    public ProfessionalDetails getProfessionalDetails() {
        return professionalDetails;
    }

    public void setProfessionalDetails(ProfessionalDetails professionalDetails) {
        this.professionalDetails = professionalDetails;
    }
}

