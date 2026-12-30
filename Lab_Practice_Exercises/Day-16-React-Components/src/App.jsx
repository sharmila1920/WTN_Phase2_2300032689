import React, { useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import StudentList from './components/StudentList';
import StudentDetails from './components/StudentDetails';

const STUDENTS = [
  { id: 1, name: 'Aarav Patel', department: 'Computer Science', email: 'aarav@uni.edu', marks: 92 },
  { id: 2, name: 'Diya Nair', department: 'Information Technology', email: 'diya@uni.edu', marks: 88 },
  { id: 3, name: 'Rohan Kulkarni', department: 'ECE', email: 'rohan@uni.edu', marks: 76 },
  { id: 4, name: 'Sneha Reddy', department: 'Computer Science', email: 'sneha@uni.edu', marks: 95 },
  { id: 5, name: 'Kabir Verma', department: 'Mechanical', email: 'kabir@uni.edu', marks: 64 },
];

export default function App() {
  const [selected, setSelected] = useState(STUDENTS[0]);

  return (
    <div>
      <Header title="Student Management Dashboard" />
      <main style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, padding: 20 }}>
        <StudentList students={STUDENTS} onSelect={setSelected} />
        <StudentDetails student={selected} />
      </main>
      <Footer />
    </div>
  );
}
