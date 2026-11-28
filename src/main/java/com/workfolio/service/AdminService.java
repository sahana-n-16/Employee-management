
package com.workfolio.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.workfolio.dto.RegisterRequest;
import com.workfolio.entity.User;
import com.workfolio.enums.Role;
import com.workfolio.repository.UserRepository;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public String createAdmin(RegisterRequest request) {

        if (userRepository.existsByCompanyEmail(
                request.getCompanyEmail())) {
            throw new IllegalArgumentException(
                    "Email already exists");
        }

        if (userRepository.existsByEmploymentId(
                request.getEmploymentId())) {
            throw new IllegalArgumentException(
                    "Employee ID already exists");
        }

        User admin = new User();

        admin.setFullName(request.getFullName());
        admin.setCompanyEmail(request.getCompanyEmail());
        admin.setEmploymentId(request.getEmploymentId());

        admin.setPassword(
                passwordEncoder.encode(request.getPassword()));

        admin.setRole(Role.ADMIN);

        userRepository.save(admin);

        return "Admin created successfully";
    }
}
