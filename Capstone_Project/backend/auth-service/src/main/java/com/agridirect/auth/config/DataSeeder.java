package com.agridirect.auth.config;

import com.agridirect.auth.entity.Role;
import com.agridirect.auth.entity.User;
import com.agridirect.auth.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return;
        }
        List<User> seeds = List.of(
                new User("Ramesh Kumar", "ramesh@agridirect.in", passwordEncoder.encode("Farmer@123"), "+91-9876543210", Role.FARMER, "Thanjavur, Tamil Nadu"),
                new User("Lakshmi Devi", "lakshmi@agridirect.in", passwordEncoder.encode("Farmer@123"), "+91-9876543211", Role.FARMER, "Nashik, Maharashtra"),
                new User("Anita Sharma", "anita@freshmart.in", passwordEncoder.encode("Retailer@123"), "+91-9811122233", Role.RETAILER, "Bengaluru, Karnataka"),
                new User("Vikram Patel", "vikram@gmail.com", passwordEncoder.encode("Customer@123"), "+91-9822233344", Role.CUSTOMER, "Pune, Maharashtra"),
                new User("Suresh Reddy", "suresh@grainhub.in", passwordEncoder.encode("Wholesaler@123"), "+91-9833344455", Role.WHOLESALER, "Hyderabad, Telangana")
        );
        userRepository.saveAll(seeds);
        log.info("Seeded {} default AgriDirect accounts.", seeds.size());
    }
}
