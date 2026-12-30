package com.wtn.day03.entity;

import jakarta.persistence.*;

@Entity
public class Address {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long addressId;
    private String city;
    private String state;
    private String postalCode;
}

@Entity
class Department {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long departmentId;
    private String name;
    @OneToMany(mappedBy = "department")
    private java.util.List<StudentEntity> students;
}

@Entity
class Course {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long courseId;
    private String courseCode;
    private String courseName;
    @ManyToMany(mappedBy = "courses")
    private java.util.Set<StudentEntity> students;
}
