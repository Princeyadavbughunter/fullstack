package com.college.restaurant;

import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataLoader implements CommandLineRunner {

    private final TableRepository tableRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataLoader(TableRepository tableRepository, UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.tableRepository = tableRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        // Create 5 sample tables
        tableRepository.save(new RestaurantTable(1, 2, true));
        tableRepository.save(new RestaurantTable(2, 4, true));
        tableRepository.save(new RestaurantTable(3, 4, true));
        tableRepository.save(new RestaurantTable(4, 6, true));
        tableRepository.save(new RestaurantTable(5, 8, true));

        // Create admin account (username: admin, password: admin)
        userRepository.save(new User("admin", passwordEncoder.encode("admin"), "ADMIN"));
    }
}
