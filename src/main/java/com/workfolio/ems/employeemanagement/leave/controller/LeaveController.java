
package com.workfolio.ems.employeemanagement.leave.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.web.bind.annotation.*;

import com.workfolio.entity.User;
import com.workfolio.ems.employeemanagement.leave.entity.LeaveApplication;
import com.workfolio.ems.employeemanagement.leave.entity.LeaveBalance;
import com.workfolio.ems.employeemanagement.leave.service.LeaveService;
import com.workfolio.ems.employeemanagement.leave.service.LeaveBalanceService;
import com.workfolio.repository.UserRepository;

@RestController
@RequestMapping("/api/leaves")
@CrossOrigin(origins = "http://localhost:5173")
public class LeaveController {

    private final LeaveService leaveService;
    private final LeaveBalanceService balanceService;
    private final UserRepository userRepository;

    public LeaveController(
            LeaveService leaveService,
            LeaveBalanceService balanceService,
            UserRepository userRepository) {
        this.leaveService = leaveService;
        this.balanceService = balanceService;
        this.userRepository = userRepository;
    }


    @PostMapping("/apply")
    public ResponseEntity<LeaveApplication> applyLeave(
            @RequestBody LeaveApplication application,
            Authentication authentication) {

        if (!isAdmin(authentication)) {
            Long employeeId = getAuthenticatedEmployeeId(authentication);
            if (application.getEmployeeId() != null
                    && !employeeId.equals(application.getEmployeeId())) {
                throw new AccessDeniedException("Leave access denied.");
            }
            application.setEmployeeId(employeeId);
        }

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(leaveService.applyLeave(application));
    }


    @GetMapping("/{employeeId}")
    public ResponseEntity<List<LeaveApplication>> getEmployeeLeaves(
            @PathVariable Long employeeId,
            Authentication authentication) {
        authorizeEmployeeAccess(employeeId, authentication);

        return ResponseEntity.ok(
                leaveService.getEmployeeLeaves(employeeId));
    }


    @GetMapping("/balance/{employeeId}")
    public ResponseEntity<List<LeaveBalance>> getLeaveBalance(
            @PathVariable Long employeeId,
            Authentication authentication) {
        authorizeEmployeeAccess(employeeId, authentication);

        return ResponseEntity.ok(
                leaveService.getLeaveBalance(employeeId));
    }


    @GetMapping("/admin/pending")
    public ResponseEntity<List<LeaveApplication>> getPendingLeaves() {

        return ResponseEntity.ok(leaveService.getPendingLeaves());
    }


    @PutMapping("/admin/{leaveId}/approve")
    public ResponseEntity<LeaveApplication> approveLeave(
            @PathVariable Long leaveId,
            @RequestParam(required = false) String remarks) {

        return ResponseEntity.ok(
                leaveService.approveLeave(leaveId, remarks));
    }


    @PutMapping("/admin/{leaveId}/reject")
    public ResponseEntity<LeaveApplication> rejectLeave(
            @PathVariable Long leaveId,
            @RequestParam(required = false) String remarks) {

        return ResponseEntity.ok(
                leaveService.rejectLeave(leaveId, remarks));
    }


    @PostMapping("/admin/balance")
    public ResponseEntity<LeaveBalance> saveLeaveBalance(
            @RequestBody LeaveBalance balance) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(balanceService.saveLeaveBalance(balance));
    }


    @GetMapping("/admin/balances")
    public ResponseEntity<List<LeaveBalance>> getAllLeaveBalances() {

        return ResponseEntity.ok(
                balanceService.getAllLeaveBalances());
    }

    private void authorizeEmployeeAccess(
            Long employeeId, Authentication authentication) {
        if (isAdmin(authentication)) {
            return;
        }
        if (!getAuthenticatedEmployeeId(authentication).equals(employeeId)) {
            throw new AccessDeniedException("Leave access denied.");
        }
    }

    private Long getAuthenticatedEmployeeId(Authentication authentication) {
        if (authentication == null
                || !authentication.isAuthenticated()
                || !AuthorityUtils.authorityListToSet(authentication.getAuthorities())
                        .contains("ROLE_EMPLOYEE")) {
            throw new AccessDeniedException("Leave access denied.");
        }

        User user = userRepository.findByCompanyEmail(authentication.getName())
                .orElseThrow(() -> new AccessDeniedException("Leave access denied."));
        try {
            return Long.valueOf(user.getEmploymentId());
        } catch (NumberFormatException | NullPointerException exception) {
            throw new AccessDeniedException("Leave access denied.");
        }
    }

    private boolean isAdmin(Authentication authentication) {
        return authentication != null
                && AuthorityUtils.authorityListToSet(authentication.getAuthorities())
                        .contains("ROLE_ADMIN");
    }
}

