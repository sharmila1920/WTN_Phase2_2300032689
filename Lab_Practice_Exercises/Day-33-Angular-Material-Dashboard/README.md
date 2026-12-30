# Day 33 — Angular Material & Student Management Dashboard

## Install Angular Material
```bash
ng add @angular/material
```

## Components Covered in Student Dashboard
- `MatToolbar` — Top navigation header
- `MatSidenav` — Collapsible sidebar menu (`/home`, `/students`, `/add-student`)
- `MatTable` + `MatPaginator` + `MatSort` — Server/client sortable & paginated student table
- `MatFormField` + `MatInput` — Search & form controls
- `MatButton` — Action buttons (Add, Edit, Delete)
- `MatDialog` — Modal dialog for Add/Edit Student & delete confirmation
- Integrated with `StudentService` (`Day-30-Angular-Services-DI`) against `http://localhost:8080/api/students`.

## Exercise 33. Angular Material and Angular Evaluation

In simple words: I use Angular Material components to build a cleaner dashboard. I add a toolbar, side navigation, data table, sorting, pagination, input fields and buttons, then connect the pages to the CRUD APIs.

```bash
ng add @angular/material
```
Use MatToolbar for the page header, MatSidenav for navigation, MatTable for student rows, MatPaginator for page navigation, MatSort for column sorting, MatFormField and MatInput for fields, MatButton for actions, and MatDialog for add/edit/delete confirmation dialogs. Import the matching Material modules or standalone components required by the installed Angular Material version.

Dashboard layout: toolbar at top; sidenav with Home/Students/Courses/Marks; main area with student summary cards and a MatTable; add/edit dialog with validated form. Connect table and dialog actions to the Student, Course and Marks REST APIs. Test CRUD, pagination, sorting, validation and API error states.
