import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="profile-card">
      <!-- Interpolation -->
      <h2>{{ student.name }}</h2>
      <p>Department: {{ student.department }} | Marks: {{ student.marks }}%</p>

      <!-- Property Binding -->
      <img [src]="avatarUrl" [alt]="student.name" width="80" />
      <button [disabled]="student.marks < 40" (click)="promote()">Promote Student</button>

      <!-- Two-way Binding (ngModel) -->
      <div>
        <label>Edit Name: </label>
        <input [(ngModel)]="student.name" />
      </div>
    </section>
  `,
})
export class StudentProfileComponent {
  student = { id: 1, name: 'Aarav Patel', department: 'Computer Science', marks: 92 };
  avatarUrl = 'https://via.placeholder.com/80';

  promote(): void {
    alert(`${this.student.name} promoted to the next semester!`);
  }
}
