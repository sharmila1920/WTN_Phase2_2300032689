import React, { Component, useEffect, useRef, useState } from 'react';

export function EventsAndRefsDemo() {
  const [name, setName] = useState('');
  const [submitted, setSubmitted] = useState('');
  const inputRef = useRef(null);
  const boxRef = useRef(null);

  const handleFocus = () => {
    inputRef.current?.focus();
    if (boxRef.current) boxRef.current.style.borderColor = '#4f46e5';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(inputRef.current?.value || name);
  };

  return (
    <form onSubmit={handleSubmit} ref={boxRef} style={{ border: '2px solid #e2e8f0', padding: 14, borderRadius: 8 }}>
      <input ref={inputRef} value={name} onChange={(e) => setName(e.target.value)} placeholder="Type student name" />
      <button type="button" onClick={handleFocus}>Focus Input</button>
      <button type="submit">Submit</button>
      {submitted && <p>Submitted value: <strong>{submitted}</strong></p>}
    </form>
  );
}

export class ClassLifecycleDemo extends Component {
  state = { count: 0 };
  componentDidMount() { console.log('[Class] componentDidMount'); }
  componentDidUpdate(prevProps, prevState) {
    if (prevState.count !== this.state.count) console.log('[Class] componentDidUpdate:', this.state.count);
  }
  componentWillUnmount() { console.log('[Class] componentWillUnmount'); }
  render() {
    return <button onClick={() => this.setState((s) => ({ count: s.count + 1 }))}>Class Count: {this.state.count}</button>;
  }
}

export function FunctionalLifecycleDemo() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    console.log('[Hook] Mounted (equivalent to componentDidMount)');
    return () => console.log('[Hook] Unmounted (equivalent to componentWillUnmount)');
  }, []);

  useEffect(() => {
    console.log('[Hook] Count updated (equivalent to componentDidUpdate):', count);
  }, [count]);

  return <button onClick={() => setCount((c) => c + 1)}>Hook Count: {count}</button>;
}
