import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-student-reactive-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="studentForm" (ngSubmit)="onSubmit()">
      <input formControlName="studentName" placeholder="Student Name" />
      <input formControlName="rollNumber" placeholder="Roll Number (e.g. WTN2026001)" />
      <input formControlName="email" placeholder="Email" />
      <input type="number" formControlName="marks" placeholder="Marks (0-100)" />
      <button type="submit" [disabled]="studentForm.invalid">Submit</button>
    </form>
  `,
})
export class StudentReactiveFormComponent {
  studentForm = this.fb.group({
    studentName: ['', [Validators.required, Validators.minLength(3)]],
    rollNumber: ['', [Validators.required, Validators.pattern(/^[A-Z0-9]{6,12}$/)]],
    email: ['', [Validators.required, Validators.email]],
    marks: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
  });

  constructor(private fb: FormBuilder) {}

  onSubmit(): void {
    if (this.studentForm.valid) {
      console.log('Submitting student to Spring Boot API:', this.studentForm.value);
    }
  }
}
