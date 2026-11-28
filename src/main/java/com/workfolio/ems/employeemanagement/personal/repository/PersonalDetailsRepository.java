package com.workfolio.ems.employeemanagement.personal.repository;

import com.workfolio.ems.employeemanagement.personal.entity.PersonalDetails;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PersonalDetailsRepository extends JpaRepository<PersonalDetails, Long> {

    Optional<PersonalDetails> findByEmployeeId(Long employeeId);
}

