# Day 15 — Introduction to React and Project Setup (Vite)

## Setup Commands
```bash
npm create vite@latest student-react-app -- --template react
cd student-react-app
npm install
npm run dev
```

## Key Project Structure
- `package.json` — Dependencies, scripts (`dev`, `build`, `preview`), metadata
- `src/` — Application components, styles, hooks, API services
- `public/` — Static assets served directly at `/`
- `src/App.jsx` — Root UI component
- `src/main.jsx` — Entry point mounting React into `#root`

Includes [`src/Welcome.jsx`](./src/Welcome.jsx) displaying student information.

## Exercise 15. Introduction to React and Project Setup

In simple words: I set up a React application and become familiar with its folders and main files. I create a simple component to display a welcome message and understand how the application starts in the browser.

```bash
npm create vite@latest student-react-app -- --template react
cd student-react-app
npm install
npm run dev
```
- package.json: project metadata, scripts and dependencies.
- src: application source files and components.
- public: static files served as-is.
- App.jsx: main application component.
- main.jsx: creates the React root and renders App.

```jsx
function Welcome() {
  return <section><h1>Welcome to Student Management</h1>
    <p>Name: Anu | Department: CSE | Roll No: 101</p></section>;
}
export default Welcome;
```
