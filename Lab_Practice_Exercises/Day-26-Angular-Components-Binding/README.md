# Day 26 — Angular Components and Data Binding

## Exercise 26. Angular Components and Data Binding

In simple words: I create a Student component and display student information on the page. I practise interpolation, property binding, event binding and two-way binding so that the page and component data can work together.

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-student',
  standalone: true,
  template: `
    <h2>{{ studentName }}</h2>
    <img [src]="photoUrl" alt="Student" width="100">
    <button (click)="changeName()">Change name</button>
    <input [(ngModel)]="studentName" placeholder="Student name">
    <p>Current name: {{ studentName }}</p>
  `
})
export class StudentComponent {
  studentName = 'Anu';
  photoUrl = 'assets/student.png';
  changeName() { this.studentName = 'Anu Kumar'; }
}
```
For ngModel, import FormsModule in the standalone component's imports (or the relevant NgModule). Interpolation {{ }} displays values; property binding [src] sets a DOM property; event binding (click) handles events; two-way binding [(ngModel)] synchronizes input and component state.
