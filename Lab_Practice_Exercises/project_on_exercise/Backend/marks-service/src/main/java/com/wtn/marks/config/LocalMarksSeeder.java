package com.wtn.marks.config;

import com.wtn.marks.entity.EventNotification;
import com.wtn.marks.entity.Marks;
import com.wtn.marks.repository.EventNotificationRepository;
import com.wtn.marks.repository.MarksRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

@Configuration
@Profile("local")
public class LocalMarksSeeder {
    @Bean
    CommandLineRunner seedMarks(MarksRepository marksRepo, EventNotificationRepository notifRepo) {
        return args -> {
            if (marksRepo.count() == 0) {
                marksRepo.save(build(1L, "Aarav Patel", "CS301", "Spring Boot & Microservices", 6, 38.0, 55.0, "A+", "PASS"));
                marksRepo.save(build(1L, "Aarav Patel", "CS302", "Full Stack Web Development", 6, 36.0, 56.0, "A+", "PASS"));
                marksRepo.save(build(2L, "Diya Nair", "IT301", "Cloud Native Architecture", 6, 35.0, 53.0, "A", "PASS"));
                marksRepo.save(build(3L, "Rohan Kulkarni", "EC201", "Digital Signal Processing", 4, 30.0, 46.5, "B+", "PASS"));
                marksRepo.save(build(4L, "Sneha Reddy", "CS301", "Spring Boot & Microservices", 6, 39.0, 56.0, "A+", "PASS"));
                marksRepo.save(build(5L, "Kabir Verma", "ME201", "Thermodynamics", 4, 24.0, 40.0, "B", "PASS"));
            }
            if (notifRepo.count() == 0) {
                notifRepo.save(new EventNotification("STUDENT_REGISTERED", 1L, "Aarav Patel", "Computer Science",
                        "Seeded event: Aarav Patel (Computer Science) onboarded in local H2 mode."));
                notifRepo.save(new EventNotification("STUDENT_REGISTERED", 4L, "Sneha Reddy", "Computer Science",
                        "Seeded event: Sneha Reddy (Computer Science) onboarded in local H2 mode."));
            }
        };
    }

    private Marks build(Long studentId, String studentName, String code, String name, int sem,
                        double internal, double external, String grade, String status) {
        Marks m = new Marks();
        m.setStudentId(studentId);
        m.setStudentName(studentName);
        m.setCourseCode(code);
        m.setCourseName(name);
        m.setSemester(sem);
        m.setInternalMarks(internal);
        m.setExternalMarks(external);
        m.setTotalMarks(internal + external);
        m.setGrade(grade);
        m.setStatus(status);
        return m;
    }
}
