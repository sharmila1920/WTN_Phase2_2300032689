package com.wtn.day03.repository;

import com.wtn.day03.entity.StudentEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface StudentAdvancedRepository extends JpaRepository<StudentEntity, Long> {

    // Pagination & department filtering
    Page<StudentEntity> findByDepartment_NameIgnoreCase(String departmentName, Pageable pageable);

    // Custom JPQL queries
    @Query("SELECT s FROM StudentEntity s WHERE s.marks >= :minMarks ORDER BY s.marks DESC")
    List<StudentEntity> findHighScorers(@Param("minMarks") Double minMarks);

    @Query("SELECT s FROM StudentEntity s JOIN FETCH s.courses WHERE s.department.name = :dept")
    List<StudentEntity> findByDepartmentWithCourses(@Param("dept") String dept);

    @Query("SELECT AVG(s.marks) FROM StudentEntity s WHERE s.department.name = :dept")
    Double calculateAverageMarksByDepartment(@Param("dept") String dept);
}
