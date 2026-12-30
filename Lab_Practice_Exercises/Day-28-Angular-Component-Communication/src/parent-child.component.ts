import { Component, EventEmitter, Input, Output } from '@angular/core';

export interface StudentCardData {
  id: number;
  name: string;
  department: string;
  marks: number;
}

@Component({
  selector: 'app-student-card',
  standalone: true,
  template: `
    <div class="card" (click)="selectStudent.emit(student)">
      <h4>{{ student.name }}</h4>
      <p>{{ student.department }} — {{ student.marks }}%</p>
    </div>
  `,
})
export class StudentCardComponent {
  @Input({ required: true }) student!: StudentCardData;
  @Output() selectStudent = new EventEmitter<StudentCardData>();
}

@Component({
  selector: 'app-parent-students',
  standalone: true,
  imports: [StudentCardComponent],
  template: `
    <h3>Selected: {{ selected?.name || 'None' }}</h3>
    @for (s of students; track s.id) {
      <app-student-card [student]="s" (selectStudent)="onSelect($event)" />
    }
  `,
})
export class ParentComponent {
  students: StudentCardData[] = [
    { id: 1, name: 'Aarav Patel', department: 'CSE', marks: 92 },
    { id: 2, name: 'Diya Nair', department: 'IT', marks: 88 },
  ];
  selected?: StudentCardData;

  onSelect(student: StudentCardData): void {
    this.selected = student;
  }
}
