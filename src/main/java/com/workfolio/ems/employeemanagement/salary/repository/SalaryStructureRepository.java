
package com.workfolio.ems.employeemanagement.salary.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.workfolio.ems.employeemanagement.salary.entity.SalaryStructure;

@Repository
public interface SalaryStructureRepository
        extends JpaRepository<SalaryStructure, Long> {


    List<SalaryStructure> findByEmployeeId(Long employeeId);


    List<SalaryStructure> findByEmployeeIdAndStatus(
            Long employeeId,
            String status
    );
}

