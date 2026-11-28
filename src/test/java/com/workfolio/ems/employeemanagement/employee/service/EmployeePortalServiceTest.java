package com.workfolio.ems.employeemanagement.employee.service;

import com.workfolio.ems.employeemanagement.employee.dto.EmployeePortalResponse;
import com.workfolio.ems.employeemanagement.employee.entity.Employee;
import com.workfolio.ems.employeemanagement.finance.entity.FinanceDetails;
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
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

class EmployeePortalServiceTest {

    private static final String COMPANY_EMAIL = "bob.smith.test@example.com";
    private static final Long EMPLOYEE_ID = 100001L;
    private static final Long USER_ID = 7L;

    private UserRepository userRepository;
    private EmployeeService employeeService;
    private ProfessionalRepository professionalRepository;
    private EmploymentHistoryRepository employmentHistoryRepository;
    private FinanceDetailsRepository financeDetailsRepository;
    private SalaryStructureService salaryStructureService;
    private SalaryComponentService salaryComponentService;
    private ProjectService projectService;
    private EmployeePortalService employeePortalService;

    @BeforeEach
    void setUp() {
        userRepository = mock(UserRepository.class);
        employeeService = mock(EmployeeService.class);
        professionalRepository = mock(ProfessionalRepository.class);
        employmentHistoryRepository = mock(EmploymentHistoryRepository.class);
        financeDetailsRepository = mock(FinanceDetailsRepository.class);
        salaryStructureService = mock(SalaryStructureService.class);
        salaryComponentService = mock(SalaryComponentService.class);
        projectService = mock(ProjectService.class);
        employeePortalService = new EmployeePortalService(
                userRepository,
                employeeService,
                professionalRepository,
                employmentHistoryRepository,
                financeDetailsRepository,
                salaryStructureService,
                salaryComponentService,
                projectService);

        User user = new User();
        user.setId(USER_ID);
        user.setCompanyEmail(COMPANY_EMAIL);
        user.setEmploymentId(String.valueOf(EMPLOYEE_ID));
        when(userRepository.findByCompanyEmail(COMPANY_EMAIL))
                .thenReturn(Optional.of(user));
    }

    @Test
    void everyPortalModuleUsesTheAuthenticatedUsersEmploymentId() {
        Employee employee = new Employee();
        employee.setId(EMPLOYEE_ID);
        employee.setFullName("Bob Smith");
        employee.setCompanyEmail(COMPANY_EMAIL);
        when(employeeService.getEmployeeById(EMPLOYEE_ID)).thenReturn(employee);

        ProfessionalDetails professional = new ProfessionalDetails();
        professional.setEmployeeId(EMPLOYEE_ID);
        when(professionalRepository.findByEmployeeId(EMPLOYEE_ID))
                .thenReturn(Optional.of(professional));
        when(employmentHistoryRepository.findByProfessionalDetails(professional))
                .thenReturn(List.of(new EmploymentHistory()));

        FinanceDetails finance = new FinanceDetails();
        when(financeDetailsRepository.findByEmployeeId(EMPLOYEE_ID))
                .thenReturn(Optional.of(finance));

        SalaryStructure structure = new SalaryStructure();
        structure.setId(88L);
        structure.setEmployeeId(EMPLOYEE_ID);
        when(salaryStructureService.getSalaryStructures(EMPLOYEE_ID))
                .thenReturn(List.of(structure));
        when(salaryComponentService.getComponents(88L))
                .thenReturn(List.of(new SalaryComponent()));

        when(projectService.getEmployeeProjects(EMPLOYEE_ID))
                .thenReturn(List.of(new Project()));

        EmployeePortalResponse.Core core =
                employeePortalService.getCoreInformation(COMPANY_EMAIL);
        EmployeePortalResponse.EmploymentHistoryView employment =
                employeePortalService.getEmploymentHistory(COMPANY_EMAIL);
        Optional<EmployeePortalResponse.Finance> financeDetails =
                employeePortalService.getFinanceDetails(COMPANY_EMAIL);
        List<EmployeePortalResponse.SalaryStructure> salaryStructures =
                employeePortalService.getSalaryStructures(COMPANY_EMAIL);
        List<EmployeePortalResponse.SalaryComponent> salaryComponents =
                employeePortalService.getSalaryComponents(COMPANY_EMAIL);
        List<EmployeePortalResponse.ProjectAssignment> projects =
                employeePortalService.getProjects(COMPANY_EMAIL);

        assertEquals(EMPLOYEE_ID, core.employeeId());
        assertNotNull(employment.currentEmployment());
        assertEquals(COMPANY_EMAIL, employment.currentEmployment().companyEmail());
        assertTrue(financeDetails.isPresent());
        assertEquals(1, salaryStructures.size());
        assertEquals(1, salaryComponents.size());
        assertEquals(1, projects.size());

        verify(employeeService, times(2)).getEmployeeById(EMPLOYEE_ID);
        verify(professionalRepository).findByEmployeeId(EMPLOYEE_ID);
        verify(financeDetailsRepository).findByEmployeeId(EMPLOYEE_ID);
        verify(salaryStructureService, times(2)).getSalaryStructures(EMPLOYEE_ID);
        verify(salaryComponentService).getComponents(88L);
        verify(projectService).getEmployeeProjects(EMPLOYEE_ID);

        verify(employeeService, never()).getEmployeeById(USER_ID);
        verify(professionalRepository, never()).findByEmployeeId(USER_ID);
        verify(financeDetailsRepository, never()).findByEmployeeId(USER_ID);
        verify(salaryStructureService, never()).getSalaryStructures(USER_ID);
        verify(projectService, never()).getEmployeeProjects(USER_ID);
    }

    @Test
    void invalidEmploymentMappingIsNotReportedAsMissingFinanceData() {
        User user = new User();
        user.setCompanyEmail(COMPANY_EMAIL);
        user.setEmploymentId("not-an-employee-id");
        when(userRepository.findByCompanyEmail(COMPANY_EMAIL))
                .thenReturn(Optional.of(user));

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> employeePortalService.getFinanceDetails(COMPANY_EMAIL));

        assertEquals(403, exception.getStatusCode().value());
        verifyNoInteractions(financeDetailsRepository);
    }
}
