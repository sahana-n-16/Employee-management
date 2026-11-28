package com.workfolio.ems.employeemanagement.leave.controller;

import com.workfolio.ems.employeemanagement.leave.entity.LeaveApplication;
import com.workfolio.ems.employeemanagement.leave.entity.LeaveBalance;
import com.workfolio.ems.employeemanagement.leave.service.LeaveBalanceService;
import com.workfolio.ems.employeemanagement.leave.service.LeaveService;
import com.workfolio.entity.User;
import com.workfolio.repository.UserRepository;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

class LeaveControllerSecurityTest {

    private LeaveService leaveService;
    private LeaveBalanceService balanceService;
    private UserRepository userRepository;
    private LeaveController controller;

    @BeforeEach
    void setUp() {
        leaveService = mock(LeaveService.class);
        balanceService = mock(LeaveBalanceService.class);
        userRepository = mock(UserRepository.class);
        controller = new LeaveController(leaveService, balanceService, userRepository);
    }

    @Test
    void employeeCanReadOwnLeaveHistory() {
        User user = employeeUser("100001");
        when(userRepository.findByCompanyEmail("employee@example.com"))
                .thenReturn(Optional.of(user));
        when(leaveService.getEmployeeLeaves(100001L)).thenReturn(List.of());

        controller.getEmployeeLeaves(100001L, authentication("employee@example.com", "EMPLOYEE"));

        verify(leaveService).getEmployeeLeaves(100001L);
    }

    @Test
    void employeeCannotReadAnotherEmployeesLeaveHistory() {
        when(userRepository.findByCompanyEmail("employee@example.com"))
                .thenReturn(Optional.of(employeeUser("100001")));

        assertThrows(AccessDeniedException.class,
                () -> controller.getEmployeeLeaves(
                        100002L, authentication("employee@example.com", "EMPLOYEE")));

        verifyNoInteractions(leaveService);
    }

    @Test
    void employeeCanReadOnlyTheirOwnLeaveBalance() {
        when(userRepository.findByCompanyEmail("employee@example.com"))
                .thenReturn(Optional.of(employeeUser("100001")));
        when(leaveService.getLeaveBalance(100001L)).thenReturn(List.of());
        Authentication authentication = authentication("employee@example.com", "EMPLOYEE");

        controller.getLeaveBalance(100001L, authentication);

        verify(leaveService).getLeaveBalance(100001L);
        assertThrows(AccessDeniedException.class,
                () -> controller.getLeaveBalance(100002L, authentication));
    }

    @Test
    void employeeApplicationUsesTheirOwnIdAndRejectsSpoofedIds() {
        when(userRepository.findByCompanyEmail("employee@example.com"))
                .thenReturn(Optional.of(employeeUser("100001")));
        Authentication authentication = authentication("employee@example.com", "EMPLOYEE");
        LeaveApplication application = new LeaveApplication();
        application.setEmployeeId(100001L);
        when(leaveService.applyLeave(application)).thenReturn(application);

        controller.applyLeave(application, authentication);

        assertEquals(100001L, application.getEmployeeId());
        verify(leaveService).applyLeave(application);

        LeaveApplication spoofedApplication = new LeaveApplication();
        spoofedApplication.setEmployeeId(100002L);
        assertThrows(AccessDeniedException.class,
                () -> controller.applyLeave(spoofedApplication, authentication));
    }

    @Test
    void employeeApplicationWithoutIdUsesTheirOwnId() {
        when(userRepository.findByCompanyEmail("employee@example.com"))
                .thenReturn(Optional.of(employeeUser("100001")));
        LeaveApplication application = new LeaveApplication();
        when(leaveService.applyLeave(application)).thenReturn(application);

        controller.applyLeave(
                application, authentication("employee@example.com", "EMPLOYEE"));

        assertEquals(100001L, application.getEmployeeId());
        verify(leaveService).applyLeave(application);
    }

    @Test
    void adminCanReadAnotherEmployeesLeaveHistory() {
        when(leaveService.getEmployeeLeaves(100002L)).thenReturn(List.of());
        when(leaveService.getLeaveBalance(100002L)).thenReturn(List.of(new LeaveBalance()));

        controller.getEmployeeLeaves(100002L, authentication("admin@example.com", "ADMIN"));
        controller.getLeaveBalance(100002L, authentication("admin@example.com", "ADMIN"));

        verify(leaveService).getEmployeeLeaves(100002L);
        verify(leaveService).getLeaveBalance(100002L);
        verifyNoInteractions(userRepository);
    }

    private User employeeUser(String employmentId) {
        User user = new User();
        user.setEmploymentId(employmentId);
        return user;
    }

    private Authentication authentication(String email, String role) {
        return new UsernamePasswordAuthenticationToken(
                email, null, List.of(new SimpleGrantedAuthority("ROLE_" + role)));
    }
}
