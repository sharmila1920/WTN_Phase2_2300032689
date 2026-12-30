# Day 17 — React Props and State

## Exercise 17. React Props and State

In simple words: I practise passing information from a parent component to a child using props. I use state when information changes on the screen, such as a counter value, marks calculation or search text.

### Props, counter, marks calculator and search
```jsx
import { useState } from "react";

function StudentCard({ id, name, department, marks }) {
  return <p>{id} – {name} – {department} – {marks}</p>;
}

function Counter() {
  const [count, setCount] = useState(0);
  return <><p>Count: {count}</p>
    <button onClick={() => setCount(c => c + 1)}>Increase</button>
    <button onClick={() => setCount(c => c - 1)}>Decrease</button></>;
}

function MarksCalculator() {
  const [values, setValues] = useState(["", "", ""]);
  const nums = values.map(Number);
  const total = nums.reduce((a,b) => a+b, 0);
  const average = total / values.length;
  const valid = values.every(v => v !== "" && Number(v) >= 0 && Number(v) <= 100);
  return <div>
    {values.map((v,i) => <input key={i} type="number" min="0" max="100"
      value={v} onChange={e => setValues(old => old.map((x,j) => j===i ? e.target.value : x))}/>)}
    {valid && <p>Total: {total}, Average: {average.toFixed(2)},
      Result: {average >= 40 ? "Pass" : "Fail"}</p>}
  </div>;
}

function StudentSearch({ students }) {
  const [query, setQuery] = useState("");
  const result = students.filter(s => s.name.toLowerCase().includes(query.toLowerCase()));
  return <><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search student"/>
    {result.map(s=><p key={s.id}>{s.name}</p>)}</>;
}
```
Props pass data from parent to child and should be treated as read-only. useState stores changing component data and causes a re-render when its setter is called. The pass threshold in this sample is 40%; follow your institution's specified threshold if different.
