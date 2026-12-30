-- ============================================================
-- WTN Capstone Project - Seed Data Script
-- Note: Student Service DataSeeder also ensures default users
--       exist with live BCrypt hashes on first startup.
-- ============================================================

-- 1. Seed student_db
USE student_db;

INSERT INTO departments (department_code, department_name, hod_name) VALUES
  ('CSE', 'Computer Science', 'Dr. Anita Sharma'),
  ('ECE', 'Electronics & Communication', 'Dr. Rajesh Nair'),
  ('IT',  'Information Technology', 'Dr. Priya Menon'),
  ('ME',  'Mechanical Engineering', 'Dr. Vikram Rao')
ON DUPLICATE KEY UPDATE hod_name = VALUES(hod_name);

INSERT INTO addresses (street, city, state, postal_code, country) VALUES
  ('14 MG Road', 'Bengaluru', 'Karnataka', '560001', 'India'),
  ('28 Anna Salai', 'Chennai', 'Tamil Nadu', '600002', 'India'),
  ('7 Banjara Hills', 'Hyderabad', 'Telangana', '500034', 'India'),
  ('102 FC Road', 'Pune', 'Maharashtra', '411004', 'India'),
  ('55 Park Street', 'Kolkata', 'West Bengal', '700016', 'India');

INSERT INTO students (roll_number, student_name, department, email, phone, gender, marks, address_id, department_id) VALUES
  ('WTN2026001', 'Aarav Patel',    'Computer Science',            'aarav.patel@university.edu',    '9876543210', 'Male',   92.5, 1, 1),
  ('WTN2026002', 'Diya Nair',      'Information Technology',      'diya.nair@university.edu',      '9876543211', 'Female', 88.0, 2, 3),
  ('WTN2026003', 'Rohan Kulkarni', 'Electronics & Communication', 'rohan.kulkarni@university.edu', '9876543212', 'Male',   76.5, 3, 2),
  ('WTN2026004', 'Sneha Reddy',    'Computer Science',            'sneha.reddy@university.edu',    '9876543213', 'Female', 95.0, 4, 1),
  ('WTN2026005', 'Kabir Verma',    'Mechanical Engineering',      'kabir.verma@university.edu',    '9876543214', 'Male',   64.0, 5, 4)
ON DUPLICATE KEY UPDATE student_name = VALUES(student_name);

INSERT INTO student_course_enrollments (student_id, course_code) VALUES
  (1, 'CS301'), (1, 'CS302'), (1, 'CS305'),
  (2, 'IT301'), (2, 'CS302'),
  (3, 'EC201'), (3, 'EC204'),
  (4, 'CS301'), (4, 'CS305'),
  (5, 'ME201')
ON DUPLICATE KEY UPDATE course_code = VALUES(course_code);

-- 2. Seed course_db
USE course_db;

INSERT INTO courses (course_code, course_name, department, credits, instructor, description, max_capacity) VALUES
  ('CS301', 'Spring Boot & Microservices', 'Computer Science',            4, 'Prof. Arvind Krishnan', 'REST APIs, Spring Data JPA, Spring Cloud, Kafka and Resilience4J.', 60),
  ('CS302', 'Full Stack Web Development',  'Computer Science',            4, 'Prof. Meera Joshi',     'React, TypeScript, Angular and REST API integration.', 60),
  ('CS305', 'Database Management Systems', 'Computer Science',            3, 'Dr. Suresh Babu',       'Relational modeling, indexing, transactions and SQL optimization.', 60),
  ('IT301', 'Cloud Native Architecture',   'Information Technology',      4, 'Prof. Kavita Iyer',     'Containers, Eureka discovery, API gateways and CI/CD pipelines.', 50),
  ('EC201', 'Digital Signal Processing',   'Electronics & Communication', 3, 'Dr. Manoj Pillai',      'Discrete-time signals, FFT and filter design.', 50),
  ('EC204', 'Embedded Systems',            'Electronics & Communication', 3, 'Prof. Sanjay Deshmukh', 'Microcontrollers, RTOS and hardware interfacing.', 45),
  ('ME201', 'Thermodynamics',              'Mechanical Engineering',      4, 'Dr. Harish Gupta',      'Laws of thermodynamics, cycles and heat transfer basics.', 55)
ON DUPLICATE KEY UPDATE course_name = VALUES(course_name);

-- 3. Seed marks_db
USE marks_db;

INSERT INTO marks (student_id, student_name, course_code, course_name, semester, internal_marks, external_marks, total_marks, grade, status) VALUES
  (1, 'Aarav Patel',    'CS301', 'Spring Boot & Microservices', 6, 38, 55, 93, 'A+', 'PASS'),
  (1, 'Aarav Patel',    'CS302', 'Full Stack Web Development',  6, 36, 56, 92, 'A+', 'PASS'),
  (2, 'Diya Nair',      'IT301', 'Cloud Native Architecture',   6, 35, 53, 88, 'A',  'PASS'),
  (3, 'Rohan Kulkarni', 'EC201', 'Digital Signal Processing',   4, 30, 46.5, 76.5, 'B+', 'PASS'),
  (4, 'Sneha Reddy',    'CS301', 'Spring Boot & Microservices', 6, 39, 56, 95, 'A+', 'PASS'),
  (5, 'Kabir Verma',    'ME201', 'Thermodynamics',              4, 24, 40, 64, 'B',  'PASS')
ON DUPLICATE KEY UPDATE total_marks = VALUES(total_marks);

INSERT INTO event_notifications (event_type, student_id, student_name, department, message) VALUES
  ('STUDENT_REGISTERED', 1, 'Aarav Patel', 'Computer Science', 'New student registered: Aarav Patel (Computer Science). Marks record initialized.'),
  ('STUDENT_REGISTERED', 4, 'Sneha Reddy', 'Computer Science', 'New student registered: Sneha Reddy (Computer Science). Marks record initialized.');
