# Day 03 — Spring Data JPA Advanced Operations

Covers:
1. Pagination & Sorting (`PageRequest.of(page, size, Sort.by("studentName"))` / `Sort.by("marks").descending()`)
2. Entity Relationships:
   - `@OneToOne` — Student ↔ Address
   - `@OneToMany` / `@ManyToOne` — Department ↔ Students
   - `@ManyToMany` — Students ↔ Courses
3. Custom JPQL queries (`@Query`, `JOIN FETCH`, `AVG` aggregation)

*(Full runnable endpoints also included in `Capstone_Project/Backend/student-service`.)*

## Exercise 3. Spring Data JPA Advanced Operations

In simple words: In this exercise, I work with student records in a more flexible way. I display records page by page, sort them, filter them and connect related entities such as students, departments, addresses and courses. JPQL helps me write queries using entity fields.

### Pagination and sorting
```java
@GetMapping("/page")
public Page<Student> page(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "5") int size) {
    return repository.findAll(PageRequest.of(page, size));
}

@GetMapping("/sort")
public List<Student> sort(@RequestParam(defaultValue = "studentName") String by) {
    return repository.findAll(Sort.by(Sort.Direction.ASC, by));
}

// Example: GET /students/page?page=0&size=5
// Example: GET /students/sort?by=marks
```
Use PageRequest.of(page, size) for zero-based pages. Validate allowed sort fields in a production API rather than accepting arbitrary field names.

### Entity relationship examples
```java
@Entity
class Address {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String city;
    @OneToOne(mappedBy = "address")
    private Student student;
}

@Entity
class Student {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long studentId;
    private String studentName;
    @OneToOne(cascade = CascadeType.ALL)
    @JoinColumn(name = "address_id")
    private Address address;

    @ManyToOne
    @JoinColumn(name = "department_id")
    private Department department;

    @ManyToMany
    @JoinTable(name = "student_courses",
      joinColumns = @JoinColumn(name = "student_id"),
      inverseJoinColumns = @JoinColumn(name = "course_id"))
    private Set<Course> courses = new HashSet<>();
}

@Entity
class Department {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String departmentName;
    @OneToMany(mappedBy = "department")
    private List<Student> students = new ArrayList<>();
}

@Entity
class Course {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String courseName;
    @ManyToMany(mappedBy = "courses")
    private Set<Student> students = new HashSet<>();
}
```
One-to-One: one student has one address. One-to-Many: one department contains many students; the Student side owns the foreign key. Many-to-Many: students can enrol in multiple courses and courses can contain multiple students. Use DTOs to avoid recursive JSON serialization.

### JPQL query
```java
public interface StudentRepository extends JpaRepository<Student, Long> {
    @Query("select s from Student s where s.marks >= :minimum")
    List<Student> findQualified(@Param("minimum") double minimum);

    @Query("select s from Student s where lower(s.department.departmentName) = lower(:name)")
    List<Student> findInDepartment(@Param("name") String name);
}
```
