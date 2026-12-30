# Day 28 — Nested Components and Component Communication

## Exercise 28. Nested Components and Component Communication

In simple words: I split the interface into parent and child components. The parent sends student information to the child using Input, and the child sends an event back using Output and EventEmitter. I also create a reusable student card.

```ts
@Component({
  selector: 'app-student-card',
  standalone: true,
  template: `<button (click)="choose.emit(student)">{{student.name}}</button>`
})
export class StudentCardComponent {
  @Input({required:true}) student!: Student;
  @Output() choose = new EventEmitter<Student>();
}

@Component({
  selector: 'app-student-parent',
  standalone: true,
  imports: [StudentCardComponent],
  template: `<app-student-card *ngFor="let s of students"
    [student]="s" (choose)="selected = $event"></app-student-card>
    <p>Selected: {{selected?.name}}</p>`
})
export class StudentParentComponent {
  students: Student[] = [];
  selected?: Student;
}
```
Import Input, Output and EventEmitter from @angular/core. @Input passes data from parent to child. @Output emits an event from child to parent. In a standalone component using *ngFor, import CommonModule or use @for control flow.
