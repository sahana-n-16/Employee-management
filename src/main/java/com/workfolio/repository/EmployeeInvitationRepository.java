
package com.workfolio.repository;

import com.workfolio.entity.EmployeeInvitation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface EmployeeInvitationRepository
        extends JpaRepository<EmployeeInvitation, Long> {

    Optional<EmployeeInvitation> findByCompanyEmail(String companyEmail);

    Optional<EmployeeInvitation> findByEmploymentId(String employmentId);

}
