# Day 27 — Angular Directives and Pipes

## Exercise 27. Angular Directives and Pipes

In simple words: I use directives to decide what appears on the page and how elements are styled. I use pipes to format information, such as names, dates, numbers and currency, and create a student list that can be filtered by department.

```ts
@Component({
  selector: 'app-student-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (students.length > 0) {
      @for (s of students; track s.id) {
        <p [ngClass]="{'topper': s.marks >= 90}"
           [ngStyle]="{'font-weight': s.marks >= 90 ? 'bold' : 'normal'}">
          {{ s.name | uppercase }} – {{ s.department | lowercase }}
          – {{ s.joined | date:'mediumDate' }} – {{ s.fee | currency:'INR' }}
          – {{ s.marks | number:'1.0-2' }}
        </p>
      }
    } @else {
      <p>No students available.</p>
    }
  `
})
export class StudentListComponent {
  students = [
    {id:1,name:'Anu',department:'CSE',joined:new Date(),fee:25000,marks:92},
    {id:2,name:'Ravi',department:'ECE',joined:new Date(),fee:24000,marks:78}
  ];
}
```
Modern Angular supports @if, @for and @switch control flow. Traditional *ngIf, *ngFor and *ngSwitch remain useful in projects using the corresponding Angular versions/imports. ngClass and ngStyle change CSS classes/styles. Built-in pipes format text, dates, currency and numbers. A department filter can be implemented by filtering students in the component/service before rendering.
