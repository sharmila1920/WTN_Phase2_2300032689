import React, { useState } from 'react';

export function StudentCard({ id, name, department, marks }) {
  return (
    <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 12, marginBottom: 8 }}>
      <strong>{name}</strong> (ID: {id}) — {department} — Marks: <b>{marks}</b>
    </div>
  );
}

export function Counter() {
  const [count, setCount] = useState(0);
  return (
    <section>
      <h3>Counter: {count}</h3>
      <button onClick={() => setCount((c) => c + 1)}>Increment</button>
      <button onClick={() => setCount((c) => c - 1)}>Decrement</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </section>
  );
}

export function MarksCalculator() {
  const [scores, setScores] = useState({ math: '', java: '', react: '' });
  const vals = [scores.math, scores.java, scores.react].map(Number);
  const total = vals.reduce((a, b) => a + (Number.isNaN(b) ? 0 : b), 0);
  const avg = (total / 3).toFixed(2);
  const result = avg >= 40 ? 'PASS' : 'FAIL';

  return (
    <section>
      <h3>Marks Calculator</h3>
      <input type="number" placeholder="Math" value={scores.math} onChange={(e) => setScores({ ...scores, math: e.target.value })} />
      <input type="number" placeholder="Java" value={scores.java} onChange={(e) => setScores({ ...scores, java: e.target.value })} />
      <input type="number" placeholder="React" value={scores.react} onChange={(e) => setScores({ ...scores, react: e.target.value })} />
      <p>Total: <strong>{total}</strong> | Average: <strong>{avg}</strong> | Result: <strong>{result}</strong></p>
    </section>
  );
}

export function StudentSearch({ students = [] }) {
  const [query, setQuery] = useState('');
  const filtered = students.filter(
    (s) => s.name.toLowerCase().includes(query.toLowerCase()) || s.department.toLowerCase().includes(query.toLowerCase())
  );
  return (
    <section>
      <h3>Student Search</h3>
      <input placeholder="Search by name or dept..." value={query} onChange={(e) => setQuery(e.target.value)} />
      {filtered.map((s) => <StudentCard key={s.id} {...s} />)}
    </section>
  );
}
