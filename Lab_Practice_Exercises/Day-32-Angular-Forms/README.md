# Day 32 — Angular Forms

## Exercise 32. Angular Forms

In simple words: I create both template-driven and reactive forms for student registration. I add checks for required fields, email format, text length and valid numeric ranges, and show a message when an entered value is not valid.

Template-driven forms use FormsModule, ngForm and ngModel. Reactive forms use ReactiveFormsModule, FormGroup, FormControl and Validators. Reactive example:
```ts
this.form = new FormGroup({
  name: new FormControl('', [Validators.required, Validators.minLength(2)]),
  email: new FormControl('', [Validators.required, Validators.email]),
  roll: new FormControl('', [Validators.required, Validators.pattern('^[0-9]{2,12}$')]),
  marks: new FormControl(0, [Validators.min(0), Validators.max(100)])
});

submit() {
  if (this.form.valid) {
    this.studentApi.addStudent(this.form.value as Student).subscribe({
      next: result => console.log('Saved', result),
      error: err => console.error('Save failed', err)
    });
  } else {
    this.form.markAllAsTouched();
  }
}
```
Display a validation message when a control is invalid and touched, for example: name.errors?.['required'] or email.errors?.['email']. Pattern validates the roll number format; min/max constrain marks. Always validate again on the backend.
