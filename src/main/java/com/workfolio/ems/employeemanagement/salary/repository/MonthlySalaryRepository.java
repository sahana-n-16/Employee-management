
package com.workfolio.ems.employeemanagement.salary.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.workfolio.ems.employeemanagement.salary.entity.MonthlySalary;

@Repository
public interface MonthlySalaryRepository
        extends JpaRepository<MonthlySalary, Long> {


    List<MonthlySalary> findByEmployeeId(Long employeeId);


    Optional<MonthlySalary> findByEmployeeIdAndSalaryMonthAndSalaryYear(
            Long employeeId,
            Integer salaryMonth,
            Integer salaryYear
    );

}

