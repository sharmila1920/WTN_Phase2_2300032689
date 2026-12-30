package com.wtn.course.config;

import com.wtn.course.entity.Course;
import com.wtn.course.repository.CourseRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

@Configuration
@Profile("local")
public class LocalCourseSeeder {
    @Bean
    CommandLineRunner seedCourses(CourseRepository repo) {
        return args -> {
            if (repo.count() == 0) {
                repo.save(new Course(null, "CS301", "Spring Boot & Microservices", "Computer Science", 4, "Prof. Arvind Krishnan", "REST APIs, Spring Data JPA, Spring Cloud, Kafka & Resilience4J.", 60));
                repo.save(new Course(null, "CS302", "Full Stack Web Development", "Computer Science", 4, "Prof. Meera Joshi", "React, TypeScript, Angular and REST API integration.", 60));
                repo.save(new Course(null, "CS305", "Database Management Systems", "Computer Science", 3, "Dr. Suresh Babu", "Relational modeling, indexing and SQL optimization.", 60));
                repo.save(new Course(null, "IT301", "Cloud Native Architecture", "Information Technology", 4, "Prof. Kavita Iyer", "Eureka discovery, API Gateways and containers.", 50));
                repo.save(new Course(null, "EC201", "Digital Signal Processing", "Electronics & Communication", 3, "Dr. Manoj Pillai", "Discrete-time signals, FFT and filter design.", 50));
                repo.save(new Course(null, "ME201", "Thermodynamics", "Mechanical Engineering", 4, "Dr. Harish Gupta", "Laws of thermodynamics and heat transfer.", 55));
            }
        };
    }
}
