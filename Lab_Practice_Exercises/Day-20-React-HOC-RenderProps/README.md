# Day 20 — Higher Order Components and Render Props

## Comparison
| Approach | Reuse Mechanism | Pros | Cons |
|----------|-----------------|------|------|
| Normal Component | Props & composition | Simple, predictable | Can duplicate cross-cutting logic |
| Higher Order Component (`withLogger`) | Function wrapping a component | Reusable cross-cutting concerns (logging, auth) | Wrapper hell, prop collisions |
| Render Props (`DataProvider`) | Function prop returning JSX | Dynamic runtime control over rendering | Nested JSX callbacks |

## Exercise 20. Higher Order Components and Render Props

In simple words: I learn two ways to reuse behaviour across React components. A higher-order component wraps another component to add functionality, while a render prop allows a component to share behaviour through a function passed as a prop.

```jsx
function withLogger(WrappedComponent) {
  return function LoggedComponent(props) {
    console.log("Rendering:", WrappedComponent.name);
    return <WrappedComponent {...props}/>;
  };
}
const LoggedStudentList = withLogger(StudentList);
const LoggedCourseList = withLogger(CourseList);

function MouseTracker({ render }) {
  const [position, setPosition] = useState({x:0,y:0});
  return <div onMouseMove={e=>setPosition({x:e.clientX,y:e.clientY})}>
    {render(position)}
  </div>;
}
// Usage: <MouseTracker render={({x,y}) => <p>{x}, {y}</p>} />
```
Normal component: renders UI from props/state. Higher Order Component: a function that takes a component and returns an enhanced component. Render props: a component receives a function prop and calls it to decide what to render. Use hooks at the top level of the component, as in the complete MouseTracker implementation.
