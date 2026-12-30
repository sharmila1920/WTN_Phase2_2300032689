package com.wtn.student.repository;

import com.wtn.student.entity.Student;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface StudentRepository extends JpaRepository<Student, Long> {
    List<Student> findByDepartmentIgnoreCase(String department);
    List<Student> findByStudentNameContainingIgnoreCase(String studentName);
    List<Student> findByMarksGreaterThan(Double marks);
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByRollNumberIgnoreCase(String rollNumber);

    Page<Student> findByDepartmentIgnoreCase(String department, Pageable pageable);

    @Query("SELECT s FROM Student s WHERE s.marks >= :minMarks ORDER BY s.marks DESC")
    List<Student> findTopPerformers(@Param("minMarks") Double minMarks);

    @Query("SELECT s FROM Student s WHERE LOWER(s.studentName) LIKE LOWER(CONCAT('%', :kw, '%')) " +
           "OR LOWER(s.rollNumber) LIKE LOWER(CONCAT('%', :kw, '%')) " +
           "OR LOWER(s.email) LIKE LOWER(CONCAT('%', :kw, '%'))")
    List<Student> searchByKeyword(@Param("kw") String keyword);
}
