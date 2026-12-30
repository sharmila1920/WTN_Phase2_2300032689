-- ============================================================
-- WTN Capstone Project - Database Initialization Script
-- Creates 3 independent microservice schemas:
--   1. student_db  (Student Registration & Auth Service - 8081)
--   2. course_db   (Course Management Service - 8082)
--   3. marks_db    (Marks Management & Kafka Notifications - 8083)
-- Also creates studentdb for Day 2 / Day 3 JPA Lab Exercises.
-- ============================================================

-- ------------------------------------------------------------
-- 1. STUDENT SERVICE DATABASE (student_db)
-- ------------------------------------------------------------
CREATE DATABASE IF NOT EXISTS student_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE student_db;

CREATE TABLE IF NOT EXISTS users (
    user_id       BIGINT AUTO_INCREMENT PRIMARY KEY,
    username      VARCHAR(50)  NOT NULL UNIQUE,
    email         VARCHAR(100) NOT NULL UNIQUE,
    password      VARCHAR(255) NOT NULL,
    role          ENUM('ADMIN', 'FACULTY', 'STUDENT') NOT NULL DEFAULT 'STUDENT',
    full_name     VARCHAR(100) NOT NULL,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS departments (
    department_id   BIGINT AUTO_INCREMENT PRIMARY KEY,
    department_code VARCHAR(10)  NOT NULL UNIQUE,
    department_name VARCHAR(100) NOT NULL UNIQUE,
    hod_name        VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS addresses (
    address_id  BIGINT AUTO_INCREMENT PRIMARY KEY,
    street      VARCHAR(150) NOT NULL,
    city        VARCHAR(80)  NOT NULL,
    state       VARCHAR(80)  NOT NULL,
    postal_code VARCHAR(20)  NOT NULL,
    country     VARCHAR(60)  NOT NULL DEFAULT 'India'
);

CREATE TABLE IF NOT EXISTS students (
    student_id    BIGINT AUTO_INCREMENT PRIMARY KEY,
    roll_number   VARCHAR(30)  NOT NULL UNIQUE,
    student_name  VARCHAR(100) NOT NULL,
    department    VARCHAR(80)  NOT NULL,
    email         VARCHAR(120) NOT NULL UNIQUE,
    phone         VARCHAR(20),
    gender        VARCHAR(20),
    marks         DOUBLE       NOT NULL DEFAULT 0.0 CHECK (marks >= 0 AND marks <= 100),
    address_id    BIGINT UNIQUE,
    department_id BIGINT,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_student_address    FOREIGN KEY (address_id)    REFERENCES addresses(address_id)       ON DELETE SET NULL,
    CONSTRAINT fk_student_department FOREIGN KEY (department_id) REFERENCES departments(department_id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS student_course_enrollments (
    student_id  BIGINT NOT NULL,
    course_code VARCHAR(20) NOT NULL,
    enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (student_id, course_code),
    CONSTRAINT fk_enroll_student FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE
);

CREATE INDEX idx_students_dept  ON students(department);
CREATE INDEX idx_students_marks ON students(marks);

-- ------------------------------------------------------------
-- 2. COURSE SERVICE DATABASE (course_db)
-- ------------------------------------------------------------
CREATE DATABASE IF NOT EXISTS course_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE course_db;

CREATE TABLE IF NOT EXISTS courses (
    course_id     BIGINT AUTO_INCREMENT PRIMARY KEY,
    course_code   VARCHAR(20)  NOT NULL UNIQUE,
    course_name   VARCHAR(120) NOT NULL,
    department    VARCHAR(80)  NOT NULL,
    credits       INT          NOT NULL CHECK (credits BETWEEN 1 AND 6),
    instructor    VARCHAR(100) NOT NULL,
    description   VARCHAR(500),
    max_capacity  INT          NOT NULL DEFAULT 60,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_courses_dept ON courses(department);

-- ------------------------------------------------------------
-- 3. MARKS SERVICE DATABASE (marks_db)
-- ------------------------------------------------------------
CREATE DATABASE IF NOT EXISTS marks_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE marks_db;

CREATE TABLE IF NOT EXISTS marks (
    marks_id      BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id    BIGINT       NOT NULL,
    student_name  VARCHAR(100) NOT NULL,
    course_code   VARCHAR(20)  NOT NULL,
    course_name   VARCHAR(120) NOT NULL,
    semester      INT          NOT NULL CHECK (semester BETWEEN 1 AND 8),
    internal_marks DOUBLE      NOT NULL DEFAULT 0 CHECK (internal_marks BETWEEN 0 AND 40),
    external_marks DOUBLE      NOT NULL DEFAULT 0 CHECK (external_marks BETWEEN 0 AND 60),
    total_marks   DOUBLE       NOT NULL CHECK (total_marks BETWEEN 0 AND 100),
    grade         VARCHAR(5)   NOT NULL,
    status        VARCHAR(10)  NOT NULL,
    recorded_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_student_course_sem (student_id, course_code, semester)
);

CREATE TABLE IF NOT EXISTS event_notifications (
    notification_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    event_type      VARCHAR(60)  NOT NULL,
    student_id      BIGINT,
    student_name    VARCHAR(100),
    department      VARCHAR(80),
    message         VARCHAR(500) NOT NULL,
    received_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_marks_student ON marks(student_id);
CREATE INDEX idx_marks_course  ON marks(course_code);

-- ------------------------------------------------------------
-- 4. LAB PRACTICE DATABASE (studentdb for Day 2 & Day 3)
-- ------------------------------------------------------------
CREATE DATABASE IF NOT EXISTS studentdb
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
