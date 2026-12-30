package com.wtn.student.config;

import com.wtn.student.entity.Student;
import com.wtn.student.repository.StudentRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

@Configuration
@Profile("local")
public class LocalStudentSeeder {
    @Bean
    CommandLineRunner seedStudents(StudentRepository repo) {
        return args -> {
            if (repo.count() == 0) {
                repo.save(new Student(null, "WTN2026001", "Aarav Patel", "Computer Science", "aarav.patel@university.edu", 92.5));
                repo.save(new Student(null, "WTN2026002", "Diya Nair", "Information Technology", "diya.nair@university.edu", 88.0));
                repo.save(new Student(null, "WTN2026003", "Rohan Kulkarni", "Electronics & Communication", "rohan.kulkarni@university.edu", 76.5));
                repo.save(new Student(null, "WTN2026004", "Sneha Reddy", "Computer Science", "sneha.reddy@university.edu", 95.0));
                repo.save(new Student(null, "WTN2026005", "Kabir Verma", "Mechanical Engineering", "kabir.verma@university.edu", 64.0));
            }
        };
    }
}
