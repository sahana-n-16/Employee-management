package com.workfolio.ems.employeemanagement.employee.controller;

import com.workfolio.config.JwtAuthenticationFilter;
import com.workfolio.config.JwtService;
import com.workfolio.config.SecurityConfig;
import com.workfolio.ems.employeemanagement.employee.dto.EmployeePortalResponse;
import com.workfolio.ems.employeemanagement.employee.service.EmployeePortalService;
import com.workfolio.repository.UserRepository;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Import;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;

import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(EmployeePortalController.class)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class})
class EmployeePortalControllerSecurityTest {

    private static final String COMPANY_EMAIL = "bob.smith.test@example.com";

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private EmployeePortalService employeePortalService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UserRepository userRepository;

    @Test
    @WithMockUser(username = COMPANY_EMAIL, roles = "EMPLOYEE")
    void employeeCanReadOwnCoreRouteWithoutSelectingAnEmployeeId() throws Exception {
        when(employeePortalService.getCoreInformation(COMPANY_EMAIL))
                .thenReturn(new EmployeePortalResponse.Core(
                        100001L, "Bob Smith", COMPANY_EMAIL, LocalDate.of(2026, 1, 1), true));

        mockMvc.perform(get("/api/employee/portal/core")
                        .param("employeeId", "100002"))
                .andExpect(status().isOk());

        verify(employeePortalService).getCoreInformation(COMPANY_EMAIL);
        verify(employeePortalService, never()).getCoreInformation("100002");
    }

    @Test
    @WithMockUser(username = "admin@example.com", roles = "ADMIN")
    void adminRoleCannotUseEmployeeSelfServiceRoutes() throws Exception {
        mockMvc.perform(get("/api/employee/portal/core"))
                .andExpect(status().isForbidden());

        verify(employeePortalService, never()).getCoreInformation("admin@example.com");
    }
}
