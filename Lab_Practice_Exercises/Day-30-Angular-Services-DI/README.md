# Day 30 — Angular Services and Dependency Injection

## Exercise 30. Angular Services and Dependency Injection

In simple words: I move the student-related logic into a service instead of keeping everything inside the component. Angular injects that service where it is needed, which makes the code easier to reuse and test.

```ts
@Injectable({providedIn:'root'})
export class StudentService {
  private students: Student[] = [];
  getStudents() { return this.students; }
  getStudentById(id:number) { return this.students.find(s => s.id === id); }
  addStudent(student:Student) { this.students.push(student); }
  updateStudent(id:number, updated:Student) {
    const index = this.students.findIndex(s => s.id === id);
    if (index >= 0) this.students[index] = updated;
  }
  deleteStudent(id:number) {
    this.students = this.students.filter(s => s.id !== id);
  }
}

@Component({...})
export class StudentComponent {
  constructor(public studentService: StudentService) {}
}
```
A service holds reusable business/data logic outside a component. Dependency injection supplies a service instance to a component or another service. For API-backed data, use HttpClient in the service instead of the in-memory array.
