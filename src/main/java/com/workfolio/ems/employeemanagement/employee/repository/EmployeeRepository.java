package com.workfolio.ems.employeemanagement.employee.repository;

import com.workfolio.ems.employeemanagement.employee.entity.Employee;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EmployeeRepository extends JpaRepository<Employee, Long> {
    boolean existsByCompanyEmail(String companyEmail);
}

