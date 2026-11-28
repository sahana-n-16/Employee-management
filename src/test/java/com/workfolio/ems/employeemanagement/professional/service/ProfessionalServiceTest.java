package com.workfolio.ems.employeemanagement.professional.service;

import com.workfolio.ems.employeemanagement.professional.entity.ProfessionalDetails;
import com.workfolio.ems.employeemanagement.professional.repository.EmploymentHistoryRepository;
import com.workfolio.ems.employeemanagement.professional.repository.ProfessionalRepository;
import com.workfolio.entity.User;
import com.workfolio.repository.UserRepository;
import java.util.Optional;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertSame;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ProfessionalServiceTest {

    @Test
    void loadsProfessionalDetailsForAuthenticatedUsersEmploymentId() {
        ProfessionalRepository professionalRepository = mock(ProfessionalRepository.class);
        EmploymentHistoryRepository employmentHistoryRepository =
                mock(EmploymentHistoryRepository.class);
        UserRepository userRepository = mock(UserRepository.class);
        User user = new User();
        user.setId(7L);
        user.setEmploymentId("100001");
        ProfessionalDetails expectedDetails = new ProfessionalDetails();
        expectedDetails.setEmployeeId(100001L);

        when(userRepository.findByCompanyEmail("bob.smith.test@example.com"))
                .thenReturn(Optional.of(user));
        when(professionalRepository.findByEmployeeId(100001L))
                .thenReturn(Optional.of(expectedDetails));

        ProfessionalService service = new ProfessionalService(
                professionalRepository, employmentHistoryRepository, userRepository);

        assertSame(
                expectedDetails,
                service.getOwnProfessionalDetails("bob.smith.test@example.com"));
        verify(professionalRepository).findByEmployeeId(100001L);
        verify(professionalRepository, never()).findByEmployeeId(7L);
    }
}
