package com.workfolio.ems.employeemanagement.personal.service;

import com.workfolio.ems.employeemanagement.personal.entity.PersonalDetails;
import com.workfolio.ems.employeemanagement.personal.repository.PersonalDetailsRepository;
import com.workfolio.entity.User;
import com.workfolio.repository.UserRepository;
import java.util.Optional;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertSame;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class PersonalDetailsServiceTest {

    @Test
    void loadsPersonalDetailsForAuthenticatedUsersEmploymentId() {
        PersonalDetailsRepository detailsRepository = mock(PersonalDetailsRepository.class);
        UserRepository userRepository = mock(UserRepository.class);
        User user = new User();
        user.setId(7L);
        user.setEmploymentId("100001");
        PersonalDetails expectedDetails = new PersonalDetails();
        expectedDetails.setEmployeeId(100001L);

        when(userRepository.findByCompanyEmail("bob.smith.test@example.com"))
                .thenReturn(Optional.of(user));
        when(detailsRepository.findByEmployeeId(100001L))
                .thenReturn(Optional.of(expectedDetails));

        PersonalDetailsService service =
                new PersonalDetailsService(detailsRepository, userRepository);

        assertSame(
                expectedDetails,
                service.getOwnPersonalDetails("bob.smith.test@example.com"));
        verify(detailsRepository).findByEmployeeId(100001L);
        verify(detailsRepository, never()).findByEmployeeId(7L);
    }
}
