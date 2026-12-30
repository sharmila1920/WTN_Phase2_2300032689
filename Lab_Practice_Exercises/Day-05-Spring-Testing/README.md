# Day 05 — Spring Testing and Mockito

Covers:
1. JUnit 5 unit tests for `StudentService` (create, retrieve, not found, delete)
2. Mockito annotations and methods: `@Mock`, `@InjectMocks`, `when()`, `thenReturn()`, `verify()`
3. REST integration tests using `MockMvc` (`@WebMvcTest`)

## Full Working Test Suites
- [`StudentServiceTest.java`](../../Capstone_Project/Backend/student-service/src/test/java/com/wtn/student/service/StudentServiceTest.java)
- [`StudentControllerTest.java`](../../Capstone_Project/Backend/student-service/src/test/java/com/wtn/student/controller/StudentControllerTest.java)
- [`CourseServiceTest.java`](../../Capstone_Project/Backend/course-service/src/test/java/com/wtn/course/service/CourseServiceTest.java)
- [`MarksServiceTest.java`](../../Capstone_Project/Backend/marks-service/src/test/java/com/wtn/marks/service/MarksServiceTest.java)

Run all tests:
```bash
mvn -f ../../Capstone_Project/Backend/pom.xml test
```

## Exercise 5. Spring Testing and Mocking

In simple words: I write tests to check whether the service and API behave as expected. Mockito lets me test the service without depending on a real database, while MockMvc helps me test HTTP requests and responses.

```java
@ExtendWith(MockitoExtension.class)
class StudentServiceTest {
    @Mock StudentRepository repository;
    @InjectMocks StudentService service;

    @Test void createsStudent() {
        Student input = new Student();
        input.setStudentName("Ravi");
        when(repository.save(input)).thenReturn(input);
        assertEquals("Ravi", service.save(input).getStudentName());
        verify(repository).save(input);
    }

    @Test void retrievesStudents() {
        when(repository.findAll()).thenReturn(List.of(new Student()));
        assertEquals(1, service.findAll().size());
    }

    @Test void deletesStudent() {
        service.deleteById(10L);
        verify(repository).deleteById(10L);
    }
}
```
For not-found tests, stub repository.findById(id) with Optional.empty() and assert that the service throws StudentNotFoundException. Use JUnit 5 assertions such as assertThrows.

### MockMvc integration test pattern
```java
@WebMvcTest(StudentController.class)
class StudentControllerTest {
    @Autowired MockMvc mvc;
    @MockBean StudentService service;

    @Test void getStudentsReturnsOk() throws Exception {
        when(service.findAll()).thenReturn(List.of());
        mvc.perform(get("/students"))
           .andExpect(status().isOk())
           .andExpect(content().json("[]"));
    }
}
```
Imports are from org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*, result.MockMvcResultMatchers.* and Mockito. Use @SpringBootTest + @AutoConfigureMockMvc for a full application integration test; @WebMvcTest focuses on the web layer.
