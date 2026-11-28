
package com.workfolio.ems.employeemanagement.employee.controller;

import com.workfolio.ems.employeemanagement.employee.dto.AddEmployeeRequest;
import com.workfolio.ems.employeemanagement.employee.entity.Employee;
import com.workfolio.ems.employeemanagement.employee.service.EmployeeService;

import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/employees")
@CrossOrigin(origins = "http://localhost:5173")
public class EmployeeController {

    @Autowired
    private EmployeeService employeeService;


    @GetMapping("/next-id")
    public ResponseEntity<Long> getNextEmployeeId() {
        return ResponseEntity.ok(employeeService.getNextEmployeeId());
    }


    @PostMapping
    public ResponseEntity<String> addEmployee(
            @Valid @RequestBody AddEmployeeRequest request) {
        String result = employeeService.addEmployee(request);
        return ResponseEntity.ok(result);
    }


    @GetMapping("/{id}")
    public ResponseEntity<Employee> getEmployeeById(@PathVariable Long id) {
        Employee employee = employeeService.getEmployeeById(id);
        return ResponseEntity.ok(employee);
    }


    @PutMapping("/{id}")
    public ResponseEntity<Employee> updateEmployee(
            @PathVariable Long id,
            @RequestBody Employee updatedEmployee) {

        Employee employee = employeeService.updateEmployee(id, updatedEmployee);
        return ResponseEntity.ok(employee);
    }


    @GetMapping
    public ResponseEntity<List<Employee>> getAllEmployees() {
        List<Employee> employees = employeeService.getAllEmployees();
        return ResponseEntity.ok(employees);
    }


    @PatchMapping("/{id}/remove")
    public ResponseEntity<Employee> removeEmployee(@PathVariable Long id) {
        return ResponseEntity.ok(employeeService.setEmployeeActive(id, false));
    }

    @PatchMapping("/{id}/restore")
    public ResponseEntity<Employee> restoreEmployee(@PathVariable Long id) {
        return ResponseEntity.ok(employeeService.setEmployeeActive(id, true));
    }
}

