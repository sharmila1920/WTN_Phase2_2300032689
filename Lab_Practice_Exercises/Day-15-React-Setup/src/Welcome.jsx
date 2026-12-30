import React from 'react';

export default function Welcome({
  name = 'Aarav Patel',
  rollNumber = 'WTN2026001',
  department = 'Computer Science',
  marks = 92.5,
}) {
  return (
    <section className="welcome-card">
      <h1>Welcome to the Student Management Portal</h1>
      <p><strong>Name:</strong> {name}</p>
      <p><strong>Roll Number:</strong> {rollNumber}</p>
      <p><strong>Department:</strong> {department}</p>
      <p><strong>Marks:</strong> {marks}%</p>
    </section>
  );
}
