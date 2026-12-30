import React from 'react';

export function Header({ title }) {
  return (
    <header style={{ background: '#111827', color: '#fff', padding: '14px 24px' }}>
      <h2 style={{ margin: 0 }}>{title}</h2>
    </header>
  );
}

export function Footer() {
  return (
    <footer style={{ textAlign: 'center', padding: 14, color: '#64748b', borderTop: '1px solid #e2e8f0' }}>
      &copy; 2026 WTN Student Management System
    </footer>
  );
}

export function StudentCard({ student, onSelect }) {
  return (
    <article
      onClick={() => onSelect?.(student)}
      style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, cursor: 'pointer', marginBottom: 10 }}
    >
      <h4 style={{ margin: '0 0 4px' }}>{student.name}</h4>
      <p style={{ margin: 0, color: '#475569' }}>
        ID: {student.id} | {student.department} | Marks: <strong>{student.marks}</strong>
      </p>
    </article>
  );
}

export function StudentList({ students, onSelect }) {
  return (
    <section>
      <h3>Students ({students.length})</h3>
      {students.map((s) => (
        <StudentCard key={s.id} student={s} onSelect={onSelect} />
      ))}
    </section>
  );
}

export function StudentDetails({ student }) {
  if (!student) return <aside>Select a student to view details.</aside>;
  return (
    <aside style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 16 }}>
      <h3>Student Details</h3>
      <p><strong>ID:</strong> {student.id}</p>
      <p><strong>Name:</strong> {student.name}</p>
      <p><strong>Department:</strong> {student.department}</p>
      <p><strong>Email:</strong> {student.email}</p>
      <p><strong>Marks:</strong> {student.marks}%</p>
    </aside>
  );
}

export default Header;
