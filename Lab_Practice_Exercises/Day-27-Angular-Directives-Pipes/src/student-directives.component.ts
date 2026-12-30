import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-student-directives',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <select [(ngModel)]="selectedDept">
      <option value="ALL">All</option>
      <option value="CSE">CSE</option>
      <option value="IT">IT</option>
    </select>

    <!-- Modern Angular control flow (@if, @for, @switch) -->
    @if (filteredStudents.length === 0) {
      <p>No students found.</p>
    } @else {
      @for (s of filteredStudents; track s.id) {
        <div [ngClass]="{ pass: s.marks >= 40, fail: s.marks < 40 }"
             [ngStyle]="{ 'border-left': s.marks >= 85 ? '4px solid green' : '4px solid gray' }">
          <strong>{{ s.name | uppercase }}</strong> ({{ s.email | lowercase }}) —
          {{ s.marks | number:'1.1-2' }}% — Fee: {{ s.fee | currency:'INR' }} —
          Enrolled: {{ s.enrolledOn | date:'mediumDate' }}
          @switch (s.department) {
            @case ('CSE') { <span>[Computing]</span> }
            @case ('IT')  { <span>[Info Tech]</span> }
            @default      { <span>[General]</span> }
          }
        </div>
      }
    }
  `,
})
export class StudentDirectivesComponent {
  selectedDept = 'ALL';
  students = [
    { id: 1, name: 'Aarav Patel', department: 'CSE', email: 'AARAV@UNI.EDU', marks: 92.5, fee: 45000, enrolledOn: new Date(2026, 6, 15) },
    { id: 2, name: 'Diya Nair', department: 'IT', email: 'DIYA@UNI.EDU', marks: 88, fee: 42000, enrolledOn: new Date(2026, 6, 16) },
  ];

  get filteredStudents() {
    return this.selectedDept === 'ALL'
      ? this.students
      : this.students.filter((s) => s.department === this.selectedDept);
  }
}
