package com.workfolio.ems.employeemanagement.project.repository;

import com.workfolio.ems.employeemanagement.project.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ProjectRepository extends JpaRepository<Project, Long> {
    Optional<Project> findByProjectCode(String projectCode);
}
