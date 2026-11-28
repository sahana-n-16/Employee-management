package com.workfolio.ems.employeemanagement.employee.service;

import com.workfolio.ems.employeemanagement.employee.dto.EmployeePortalResponse;
import com.workfolio.ems.employeemanagement.employee.entity.Employee;
import com.workfolio.ems.employeemanagement.finance.repository.FinanceDetailsRepository;
import com.workfolio.ems.employeemanagement.professional.entity.EmploymentHistory;
import com.workfolio.ems.employeemanagement.professional.entity.ProfessionalDetails;
import com.workfolio.ems.employeemanagement.professional.repository.EmploymentHistoryRepository;
import com.workfolio.ems.employeemanagement.professional.repository.ProfessionalRepository;
import com.workfolio.ems.employeemanagement.project.entity.Project;
import com.workfolio.ems.employeemanagement.project.service.ProjectService;
import com.workfolio.ems.employeemanagement.salary.entity.SalaryComponent;
import com.workfolio.ems.employeemanagement.salary.entity.SalaryStructure;
import com.workfolio.ems.employeemanagement.salary.service.SalaryComponentService;
import com.workfolio.ems.employeemanagement.salary.service.SalaryStructureService;
import com.workfolio.entity.User;
import com.workfolio.repository.UserRepository;
import java.util.List;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class EmployeePortalService {

    private final UserRepository userRepository;
    private final EmployeeService employeeService;
    private final ProfessionalRepository professionalRepository;
    private final EmploymentHistoryRepository employmentHistoryRepository;
    private final FinanceDetailsRepository financeDetailsRepository;
    private final SalaryStructureService salaryStructureService;
    private final SalaryComponentService salaryComponentService;
    private final ProjectService projectService;

    public EmployeePortalService(
            UserRepository userRepository,
            EmployeeService employeeService,
            ProfessionalRepository professionalRepository,
            EmploymentHistoryRepository employmentHistoryRepository,
            FinanceDetailsRepository financeDetailsRepository,
            SalaryStructureService salaryStructureService,
            SalaryComponentService salaryComponentService,
            ProjectService projectService) {
        this.userRepository = userRepository;
        this.employeeService = employeeService;
        this.professionalRepository = professionalRepository;
        this.employmentHistoryRepository = employmentHistoryRepository;
        this.financeDetailsRepository = financeDetailsRepository;
        this.salaryStructureService = salaryStructureService;
        this.salaryComponentService = salaryComponentService;
        this.projectService = projectService;
    }

    @Transactional(readOnly = true)
    public EmployeePortalResponse.Core getCoreInformation(String companyEmail) {
        Employee employee = employeeService.getEmployeeById(resolveEmployeeId(companyEmail));
        return new EmployeePortalResponse.Core(
                employee.getId(),
                employee.getFullName(),
                employee.getCompanyEmail(),
                employee.getDateOfJoining(),
                employee.isActive());
    }

    @Transactional(readOnly = true)
    public EmployeePortalResponse.EmploymentHistoryView getEmploymentHistory(
            String companyEmail) {
        Long employeeId = resolveEmployeeId(companyEmail);
        Employee employee = employeeService.getEmployeeById(employeeId);
        Optional<ProfessionalDetails> professional =
                professionalRepository.findByEmployeeId(employeeId);

        if (professional.isEmpty()) {
            return new EmployeePortalResponse.EmploymentHistoryView(null, List.of());
        }

        ProfessionalDetails details = professional.get();
        EmployeePortalResponse.CurrentEmployment current =
                new EmployeePortalResponse.CurrentEmployment(
                        employee.getCompanyEmail(),
                        employee.getDateOfJoining(),
                        details.getDesignation(),
                        details.getDepartment(),
                        details.getOfficePhone(),
                        details.getCity(),
                        details.getPinCode(),
                        details.getOfficeAddress(),
                        details.getReportingManager());
        List<EmployeePortalResponse.PreviousEmployment> previous =
                employmentHistoryRepository.findByProfessionalDetails(details).stream()
                        .map(this::toPreviousEmployment)
                        .toList();

        return new EmployeePortalResponse.EmploymentHistoryView(current, previous);
    }

    @Transactional(readOnly = true)
    public Optional<EmployeePortalResponse.Finance> getFinanceDetails(String companyEmail) {
        return financeDetailsRepository.findByEmployeeId(resolveEmployeeId(companyEmail))
                .map(details -> new EmployeePortalResponse.Finance(
                        details.getPanNumber(),
                        details.getAadhaarNumber(),
                        details.getBankName(),
                        details.getBankBranch(),
                        details.getAccountNumber(),
                        details.getIfscCode()));
    }

    @Transactional(readOnly = true)
    public List<EmployeePortalResponse.SalaryStructure> getSalaryStructures(
            String companyEmail) {
        return salaryStructureService.getSalaryStructures(resolveEmployeeId(companyEmail))
                .stream()
                .map(this::toSalaryStructure)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<EmployeePortalResponse.SalaryComponent> getSalaryComponents(
            String companyEmail) {
        List<SalaryStructure> structures =
                salaryStructureService.getSalaryStructures(resolveEmployeeId(companyEmail));
        return structures.stream()
                .flatMap(structure -> salaryComponentService
                        .getComponents(structure.getId())
                        .stream()
                        .map(component -> toSalaryComponent(structure, component)))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<EmployeePortalResponse.ProjectAssignment> getProjects(String companyEmail) {
        return projectService.getEmployeeProjects(resolveEmployeeId(companyEmail))
                .stream()
                .map(this::toProjectAssignment)
                .toList();
    }

    private Long resolveEmployeeId(String companyEmail) {
        User user = userRepository.findByCompanyEmail(companyEmail)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.FORBIDDEN, "Employee access could not be verified."));
        String employmentId = user.getEmploymentId();
        if (employmentId == null || employmentId.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Employee access could not be verified.");
        }

        try {
            long employeeId = Long.parseLong(employmentId);
            if (employeeId <= 0) {
                throw new NumberFormatException("Employee ID must be positive.");
            }
            return employeeId;
        } catch (NumberFormatException exception) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Employee access could not be verified.", exception);
        }
    }

    private EmployeePortalResponse.PreviousEmployment toPreviousEmployment(
            EmploymentHistory history) {
        return new EmployeePortalResponse.PreviousEmployment(
                history.getCompanyName(),
                history.getDesignation(),
                history.getJoiningDate(),
                history.getEndDate());
    }

    private EmployeePortalResponse.SalaryStructure toSalaryStructure(
            SalaryStructure structure) {
        return new EmployeePortalResponse.SalaryStructure(
                structure.getId(),
                structure.getAnnualCtc(),
                structure.getEffectiveFrom(),
                structure.getEffectiveTo(),
                structure.getStatus());
    }

    private EmployeePortalResponse.SalaryComponent toSalaryComponent(
            SalaryStructure structure,
            SalaryComponent component) {
        return new EmployeePortalResponse.SalaryComponent(
                structure.getId(),
                component.getComponentName(),
                component.getComponentType(),
                component.getAnnualAmount());
    }

    private EmployeePortalResponse.ProjectAssignment toProjectAssignment(Project project) {
        return new EmployeePortalResponse.ProjectAssignment(
                project.getId(),
                project.getProjectCode(),
                project.getClientName(),
                project.getStartDate(),
                project.getEndDate(),
                project.getTasks(),
                project.getResponsibilities(),
                project.getProgress());
    }
}
