package com.workfolio.ems.attendance.controller;

import com.workfolio.ems.attendance.entity.Attendance;
import com.workfolio.ems.attendance.service.AttendanceService;
import com.workfolio.ems.employeemanagement.employee.entity.Employee;
import com.workfolio.ems.employeemanagement.employee.repository.EmployeeRepository;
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

class AttendanceControllerSecurityTest {

    private AttendanceService attendanceService;
    private UserRepository userRepository;
    private EmployeeRepository employeeRepository;
    private AttendanceController controller;

    @BeforeEach
    void setUp() {
        attendanceService = mock(AttendanceService.class);
        userRepository = mock(UserRepository.class);
        employeeRepository = mock(EmployeeRepository.class);
        controller = new AttendanceController(
                attendanceService, userRepository, employeeRepository);
    }

    @Test
    void employeeCanCheckInOnlyForTheirOwnActiveEmployeeRecord() {
        User user = new User();
        user.setEmploymentId("100001");
        Employee employee = new Employee();
        employee.setActive(true);
        when(userRepository.findByCompanyEmail("employee@example.com"))
                .thenReturn(Optional.of(user));
        when(employeeRepository.findById(100001L)).thenReturn(Optional.of(employee));
        when(attendanceService.checkIn(100001L)).thenReturn(new Attendance());

        controller.checkIn(100001L, authentication("employee@example.com", "EMPLOYEE"));

        verify(attendanceService).checkIn(100001L);
    }

    @Test
    void employeeCannotAccessAnotherEmployeesAttendance() {
        User user = new User();
        user.setEmploymentId("100001");
        when(userRepository.findByCompanyEmail("employee@example.com"))
                .thenReturn(Optional.of(user));

        assertThrows(AccessDeniedException.class,
                () -> controller.checkIn(100002L,
                        authentication("employee@example.com", "EMPLOYEE")));

        verifyNoInteractions(attendanceService, employeeRepository);
    }

    @Test
    void employeeCannotUseAttendanceAfterTheirRecordIsArchived() {
        User user = new User();
        user.setEmploymentId("100001");
        Employee employee = new Employee();
        employee.setActive(false);
        when(userRepository.findByCompanyEmail("employee@example.com"))
                .thenReturn(Optional.of(user));
        when(employeeRepository.findById(100001L)).thenReturn(Optional.of(employee));

        assertThrows(AccessDeniedException.class,
                () -> controller.checkIn(100001L,
                        authentication("employee@example.com", "EMPLOYEE")));

        verifyNoInteractions(attendanceService);
    }

    @Test
    void adminCanRequestAnyEmployeeAttendance() {
        when(attendanceService.checkIn(100002L)).thenReturn(new Attendance());

        var response = controller.checkIn(100002L,
                authentication("admin@example.com", "ADMIN"));

        assertEquals(201, response.getStatusCode().value());
        verify(attendanceService).checkIn(100002L);
        verifyNoInteractions(userRepository, employeeRepository);
    }

    private Authentication authentication(String email, String role) {
        return new UsernamePasswordAuthenticationToken(
                email, null, List.of(new SimpleGrantedAuthority("ROLE_" + role)));
    }
}
