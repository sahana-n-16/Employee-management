package com.workfolio.ems.attendance.controller;

import com.workfolio.ems.attendance.dto.AttendanceResponse;
import com.workfolio.ems.attendance.service.AttendanceService;
import com.workfolio.ems.employeemanagement.employee.entity.Employee;
import com.workfolio.ems.employeemanagement.employee.repository.EmployeeRepository;
import com.workfolio.entity.User;
import com.workfolio.repository.UserRepository;
import java.time.LocalDate;
import java.util.List;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/attendance/{employeeId}")
public class AttendanceController {

    private final AttendanceService attendanceService;
    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;

    public AttendanceController(
            AttendanceService attendanceService,
            UserRepository userRepository,
            EmployeeRepository employeeRepository) {
        this.attendanceService = attendanceService;
        this.userRepository = userRepository;
        this.employeeRepository = employeeRepository;
    }

    @PostMapping("/check-in")
    public ResponseEntity<AttendanceResponse> checkIn(
            @PathVariable Long employeeId, Authentication authentication) {
        authorizeEmployeeAccess(employeeId, authentication);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(AttendanceResponse.from(attendanceService.checkIn(employeeId)));
    }

    @PostMapping("/check-out")
    public ResponseEntity<AttendanceResponse> checkOut(
            @PathVariable Long employeeId, Authentication authentication) {
        authorizeEmployeeAccess(employeeId, authentication);
        return ResponseEntity.ok(
                AttendanceResponse.from(attendanceService.checkOut(employeeId)));
    }

    @GetMapping("/daily")
    public ResponseEntity<AttendanceResponse> getDailyAttendance(
            @PathVariable Long employeeId,
            @RequestParam LocalDate date,
            Authentication authentication) {
        authorizeEmployeeAccess(employeeId, authentication);
        return ResponseEntity.ok(AttendanceResponse.from(
                attendanceService.getDailyAttendance(employeeId, date)));
    }

    @GetMapping("/monthly")
    public ResponseEntity<List<AttendanceResponse>> getMonthlyAttendance(
            @PathVariable Long employeeId,
            @RequestParam int year,
            @RequestParam int month,
            Authentication authentication) {
        authorizeEmployeeAccess(employeeId, authentication);
        List<AttendanceResponse> response = attendanceService
                .getMonthlyAttendance(employeeId, year, month)
                .stream()
                .map(AttendanceResponse::from)
                .toList();
        return ResponseEntity.ok(response);
    }

    private void authorizeEmployeeAccess(Long employeeId, Authentication authentication) {
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(authority -> "ROLE_ADMIN".equals(authority.getAuthority()));
        if (isAdmin) {
            return;
        }

        User user = userRepository.findByCompanyEmail(authentication.getName())
                .orElseThrow(() -> new AccessDeniedException("Attendance access denied."));
        if (!String.valueOf(employeeId).equals(user.getEmploymentId())) {
            throw new AccessDeniedException("Attendance access denied.");
        }

        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new AccessDeniedException("Attendance access denied."));
        if (!employee.isActive()) {
            throw new AccessDeniedException("Attendance access denied.");
        }
    }
}
