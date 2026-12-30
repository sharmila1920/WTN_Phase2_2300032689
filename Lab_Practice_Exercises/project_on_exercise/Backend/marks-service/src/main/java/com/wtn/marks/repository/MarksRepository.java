package com.wtn.marks.repository;

import com.wtn.marks.entity.Marks;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MarksRepository extends JpaRepository<Marks, Long> {
    List<Marks> findByStudentId(Long studentId);
    List<Marks> findByCourseCodeIgnoreCase(String courseCode);
}
