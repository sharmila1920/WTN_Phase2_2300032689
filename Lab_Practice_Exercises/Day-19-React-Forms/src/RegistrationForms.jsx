import React, { useRef, useState } from 'react';

export function ControlledRegistrationForm() {
  const [form, setForm] = useState({ name: '', rollNumber: '', email: '', department: 'CSE', gender: 'Male' });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(null);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Student name is required';
    if (!/^[A-Z0-9]{6,12}$/i.test(form.rollNumber)) e.rollNumber = 'Roll number must be 6-12 alphanumeric chars';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email address';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) setSubmitted(form);
  };

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <input placeholder="Student Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        {errors.name && <small style={{ color: 'red' }}>{errors.name}</small>}

        <input placeholder="Roll Number" value={form.rollNumber} onChange={(e) => setForm({ ...form, rollNumber: e.target.value })} />
        {errors.rollNumber && <small style={{ color: 'red' }}>{errors.rollNumber}</small>}

        <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        {errors.email && <small style={{ color: 'red' }}>{errors.email}</small>}

        <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
          <option value="CSE">CSE</option><option value="IT">IT</option><option value="ECE">ECE</option>
        </select>
        <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
          <option>Male</option><option>Female</option><option>Other</option>
        </select>
        <button type="submit">Register</button>
      </form>
      {submitted && <pre>{JSON.stringify(submitted, null, 2)}</pre>}
    </div>
  );
}

export function UncontrolledRegistrationForm() {
  const nameRef = useRef(null);
  const rollRef = useRef(null);
  const handleSubmit = (e) => {
    e.preventDefault();
    alert(`Uncontrolled Submit -> Name: ${nameRef.current.value}, Roll: ${rollRef.current.value}`);
  };
  return (
    <form onSubmit={handleSubmit}>
      <input ref={nameRef} placeholder="Student Name (Uncontrolled)" />
      <input ref={rollRef} placeholder="Roll Number (Uncontrolled)" />
      <button type="submit">Submit Uncontrolled</button>
    </form>
  );
}
