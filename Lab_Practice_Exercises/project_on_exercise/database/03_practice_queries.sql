-- ============================================================
-- WTN Capstone & GenAI Lab - Verification SQL Queries
-- ============================================================

-- 1. List all students ordered by marks descending
USE student_db;
SELECT student_id, roll_number, student_name, department, email, marks
FROM students
ORDER BY marks DESC;

-- 2. Find students with marks greater than 80 in Computer Science
SELECT student_name, department, marks
FROM students
WHERE department = 'Computer Science' AND marks > 80;

-- 3. Department-wise student count and average marks
SELECT department,
       COUNT(*) AS total_students,
       ROUND(AVG(marks), 2) AS avg_marks,
       MAX(marks) AS highest_marks,
       MIN(marks) AS lowest_marks
FROM students
GROUP BY department
ORDER BY avg_marks DESC;

-- 4. Join students with addresses and departments
SELECT s.roll_number, s.student_name, d.department_code, a.city, a.state, s.marks
FROM students s
LEFT JOIN departments d ON s.department_id = d.department_id
LEFT JOIN addresses a   ON s.address_id = a.address_id;

-- 5. Course enrollment summary
SELECT s.student_name, GROUP_CONCAT(e.course_code ORDER BY e.course_code) AS enrolled_courses
FROM students s
LEFT JOIN student_course_enrollments e ON s.student_id = e.student_id
GROUP BY s.student_id, s.student_name;

-- 6. Marks summary and pass percentage
USE marks_db;
SELECT course_code,
       course_name,
       COUNT(*) AS entries,
       ROUND(AVG(total_marks), 2) AS avg_score,
       SUM(CASE WHEN status = 'PASS' THEN 1 ELSE 0 END) AS passed_count,
       ROUND(100.0 * SUM(CASE WHEN status = 'PASS' THEN 1 ELSE 0 END) / COUNT(*), 2) AS pass_pct
FROM marks
GROUP BY course_code, course_name;

-- 7. Top performing students across recorded marks
SELECT student_id, student_name, ROUND(AVG(total_marks), 2) AS average_marks, COUNT(*) AS subjects
FROM marks
GROUP BY student_id, student_name
HAVING AVG(total_marks) >= 85
ORDER BY average_marks DESC;

-- 8. Recent Kafka event notifications
SELECT notification_id, event_type, student_id, student_name, department, message, received_at
FROM event_notifications
ORDER BY received_at DESC
LIMIT 10;
