# Day 21 — Context API and React Router

Full working implementation is located in the Capstone React application:
- `AuthContext` (user authentication state, JWT storage, role check): [`Capstone_Project/Frontend/src/context/AuthContext.jsx`](../../Capstone_Project/Frontend/src/context/AuthContext.jsx)
- Protected Route guard: [`Capstone_Project/Frontend/src/components/ProtectedRoute.jsx`](../../Capstone_Project/Frontend/src/components/ProtectedRoute.jsx)
- Nested & dynamic routing (`/students/:id`, `/courses`, `/marks`, `/dashboard`): [`Capstone_Project/Frontend/src/App.jsx`](../../Capstone_Project/Frontend/src/App.jsx)

## Exercise 21. Context API and React Router

In simple words: I use React Router to move between pages without reloading the whole application. I use Context API to share information, such as login status, between components and protect pages that should only be available to signed-in users.

```jsx
import { createContext, useContext, useState } from "react";
import { BrowserRouter, Routes, Route, Link, Navigate } from "react-router-dom";

const AuthContext = createContext(null);
function AuthProvider({children}) {
  const [user, setUser] = useState(null);
  return <AuthContext.Provider value={{user, login:()=>setUser({name:"Student"}), logout:()=>setUser(null)}}>
    {children}
  </AuthContext.Provider>;
}
function ProtectedRoute({children}) {
  const {user} = useContext(AuthContext);
  return user ? children : <Navigate to="/about"/>;
}
function Home(){return <h2>Home</h2>}
function Student(){return <h2>Student Dashboard</h2>}
function Courses(){return <h2>Courses</h2>}
function About(){return <h2>About / Sign in required</h2>}

export default function App() {
  return <AuthProvider><BrowserRouter>
    <nav><Link to="/">Home</Link> | <Link to="/students">Student</Link> |
      <Link to="/courses">Courses</Link> | <Link to="/about">About</Link></nav>
    <Routes>
      <Route path="/" element={<Home/>}/>
      <Route path="/students" element={<ProtectedRoute><Student/></ProtectedRoute>}/>
      <Route path="/courses" element={<Courses/>}/>
      <Route path="/about" element={<About/>}/>
    </Routes>
  </BrowserRouter></AuthProvider>;
}
```
Install React Router with npm install react-router-dom. Context shares values across a component tree without passing props through every level. This is a learning-only authentication example; production authentication must validate credentials on a trusted backend and protect APIs there too.
