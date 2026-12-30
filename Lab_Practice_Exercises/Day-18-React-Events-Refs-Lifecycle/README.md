# Day 18 — React Events, Refs and Lifecycle

## Exercise 18. React Events, Refs and Lifecycle

In simple words: I respond to user actions such as clicks, typing and form submission. I use a ref when I need to access an element directly, and I learn how effects can run when a component is displayed or when its data changes.

```jsx
import { useEffect, useRef, useState } from "react";

function EventAndRefDemo() {
  const inputRef = useRef(null);
  const [name, setName] = useState("");
  const [submitted, setSubmitted] = useState("");
  useEffect(() => { inputRef.current?.focus(); }, []);
  function submit(e) {
    e.preventDefault();
    setSubmitted(name);
  }
  return <form onSubmit={submit}>
    <input ref={inputRef} value={name} onChange={e=>setName(e.target.value)}/>
    <button type="submit">Submit</button>
    <p>Submitted: {submitted}</p>
  </form>;
}
```
onClick handles a click, onChange responds to input changes and onSubmit handles form submission. useRef keeps a mutable reference between renders and can point to a DOM node. Class lifecycle methods map conceptually to useEffect: componentDidMount is an effect with an empty dependency list; componentDidUpdate is an effect that reruns when dependencies change; componentWillUnmount is the cleanup function returned by an effect.
