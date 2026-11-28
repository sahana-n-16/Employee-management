
package com.workfolio.ems.employeemanagement.professional.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.workfolio.ems.employeemanagement.professional.entity.EmploymentHistory;
import com.workfolio.ems.employeemanagement.professional.entity.ProfessionalDetails;
import com.workfolio.ems.employeemanagement.professional.repository.EmploymentHistoryRepository;
import com.workfolio.ems.employeemanagement.professional.repository.ProfessionalRepository;
import com.workfolio.entity.User;
import com.workfolio.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ProfessionalService {

    private final ProfessionalRepository professionalRepository;
    private final EmploymentHistoryRepository employmentHistoryRepository;
    private final UserRepository userRepository;

    public ProfessionalService(
            ProfessionalRepository professionalRepository,
            EmploymentHistoryRepository employmentHistoryRepository,
            UserRepository userRepository) {

        this.professionalRepository = professionalRepository;
        this.employmentHistoryRepository = employmentHistoryRepository;
        this.userRepository = userRepository;
    }


    public ProfessionalDetails getProfessionalDetails(Long employeeId) {

        return professionalRepository.findByEmployeeId(employeeId)
                .orElseThrow(() -> new RuntimeException(
                        "Professional details not found for employee ID: " + employeeId));
    }

    @Transactional(readOnly = true)
    public ProfessionalDetails getOwnProfessionalDetails(String companyEmail) {
        User user = userRepository.findByCompanyEmail(companyEmail)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Employee account not found."));
        String employmentId = user.getEmploymentId();
        if (employmentId == null || employmentId.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Employee profile not found.");
        }

        try {
            return getProfessionalDetails(Long.valueOf(employmentId));
        } catch (NumberFormatException exception) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Employee profile not found.", exception);
        }
    }


    public ProfessionalDetails saveProfessionalDetails(ProfessionalDetails details) {

        return professionalRepository.save(details);
    }


    @Transactional
    public EmploymentHistory addEmploymentHistory(
            Long employeeId, EmploymentHistory history) {


        if (history.getJoiningDate() == null || history.getEndDate() == null) {
            throw new IllegalArgumentException(
                    "Joining date and end date are required.");
        }

        if (history.getEndDate().isBefore(history.getJoiningDate())) {
            throw new IllegalArgumentException(
                    "End date cannot be before joining date.");
        }

        if (history.getCompanyName() == null ||
                history.getCompanyName().isBlank()) {
            throw new IllegalArgumentException(
                    "Company name is required.");
        }

        if (history.getDesignation() == null || history.getDesignation().isBlank()) {
            throw new IllegalArgumentException("Previous designation is required.");
        }

        ProfessionalDetails professionalDetails =
                getProfessionalDetails(employeeId);

        history.setProfessionalDetails(professionalDetails);

        return employmentHistoryRepository.save(history);
    }


    public List<EmploymentHistory> getEmploymentHistory(Long employeeId) {

        ProfessionalDetails professionalDetails =
                getProfessionalDetails(employeeId);

        return employmentHistoryRepository
                .findByProfessionalDetails(professionalDetails);
    }


    @Transactional
    public EmploymentHistory updateEmploymentHistoryDesignation(
            Long employeeId, Long historyId, String designation) {

        if (designation == null || designation.isBlank()) {
            throw new IllegalArgumentException("Previous designation is required.");
        }

        EmploymentHistory history = employmentHistoryRepository.findById(historyId)
                .orElseThrow(() -> new RuntimeException(
                        "Employment history not found with ID: " + historyId));

        Long recordEmployeeId = history.getProfessionalDetails().getEmployeeId();
        if (!recordEmployeeId.equals(employeeId)) {
            throw new IllegalArgumentException(
                    "This employment record does not belong to employee ID: " + employeeId);
        }

        history.setDesignation(designation.trim());
        return employmentHistoryRepository.save(history);
    }


    @Transactional
    public void deleteEmploymentHistory(Long employeeId, Long historyId) {


        EmploymentHistory history = employmentHistoryRepository.findById(historyId)
                .orElseThrow(() -> new RuntimeException(
                        "Employment history not found with ID: " + historyId));


        Long recordEmployeeId = history.getProfessionalDetails().getEmployeeId();

        if (!recordEmployeeId.equals(employeeId)) {
            throw new IllegalArgumentException(
                    "This employment record does not belong to employee ID: "
                            + employeeId);
        }


        employmentHistoryRepository.delete(history);
    }
}

