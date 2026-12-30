import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', loadComponent: () => import('./home.component').then((m) => m.HomeComponent) },
  { path: 'students', loadComponent: () => import('./students.component').then((m) => m.StudentsComponent) },
  { path: 'students/:id', loadComponent: () => import('./student-detail.component').then((m) => m.StudentDetailComponent) },
  { path: 'add-student', loadComponent: () => import('./add-student.component').then((m) => m.AddStudentComponent) },
];
