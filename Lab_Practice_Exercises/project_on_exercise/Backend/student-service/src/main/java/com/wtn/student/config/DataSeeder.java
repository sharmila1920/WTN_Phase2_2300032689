package com.wtn.student.config;

import com.wtn.student.entity.Role;
import com.wtn.student.entity.User;
import com.wtn.student.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * Seeds default ADMIN, FACULTY, and STUDENT accounts with live BCrypt hashes.
 */
@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner seedDefaultUsers(UserRepository userRepository, PasswordEncoder encoder) {
        return args -> {
            if (!userRepository.existsByUsername("admin")) {
                userRepository.save(new User("admin", "admin@university.edu",
                        encoder.encode("Admin@123"), Role.ADMIN, "System Administrator"));
            }
            if (!userRepository.existsByUsername("faculty")) {
                userRepository.save(new User("faculty", "faculty@university.edu",
                        encoder.encode("Faculty@123"), Role.FACULTY, "Prof. Arvind Krishnan"));
            }
            if (!userRepository.existsByUsername("student")) {
                userRepository.save(new User("student", "student@university.edu",
                        encoder.encode("Student@123"), Role.STUDENT, "Aarav Patel"));
            }
        };
    }
}
