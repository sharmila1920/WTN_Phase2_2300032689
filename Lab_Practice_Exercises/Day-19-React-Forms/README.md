# Day 19 — Composable Components and Form Handling

## Exercise 19. Composable Components and Form Handling

In simple words: I build forms that collect student information and manage the entered values. I practise controlled inputs, validation and reusable form components so that the form is easier to maintain.

```jsx
import { useRef, useState } from "react";

function RegistrationForm() {
  const [form, setForm] = useState({name:"", roll:"", email:"", department:"", gender:""});
  const [submitted, setSubmitted] = useState(null);
  const rollRef = useRef(null); // uncontrolled field example

  function change(e) {
    setForm({...form, [e.target.name]: e.target.value});
  }
  function submit(e) {
    e.preventDefault();
    if (!form.name || !form.department || !form.gender) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return;
    if (!/^\d{2,12}$/.test(form.roll)) return;
    setSubmitted({...form, roll: rollRef.current.value});
  }
  return <form onSubmit={submit}>
    <input name="name" placeholder="Student name" value={form.name} onChange={change} required/>
    <input name="roll" placeholder="Roll number" value={form.roll} onChange={change} required pattern="\d{2,12}"/>
    <input name="email" type="email" placeholder="Email" value={form.email} onChange={change} required/>
    <input name="department" placeholder="Department" value={form.department} onChange={change} required/>
    <select name="gender" value={form.gender} onChange={change} required>
      <option value="">Select gender</option><option>Female</option><option>Male</option><option>Other</option>
    </select>
    <button>Register</button>
    {submitted && <pre>{JSON.stringify(submitted, null, 2)}</pre>}
  </form>;
}
```
A controlled input takes its value from React state. An uncontrolled input stores its current value in the DOM and is read with a ref. The example demonstrates controlled fields; to demonstrate an uncontrolled field, remove value/onChange from that input and read it through rollRef.current.value. Keep validation on both client and server.
