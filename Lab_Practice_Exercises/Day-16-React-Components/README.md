# Day 16 — React Components and JSX

Demonstrates component composition with:
- `Header`
- `Footer`
- `StudentCard` (reusable)
- `StudentList` (renders 5 student records)
- `StudentDetails`

## Exercise 16. React Components and JSX

In simple words: I divide the page into small reusable components such as a header, footer, student list and student card. JSX allows me to write the page structure in a JavaScript-friendly format, while component composition helps keep the code organised.

```jsx
function Header() { return <header><h1>Student Portal</h1></header>; }
function Footer() { return <footer>© 2026 Student Portal</footer>; }
function StudentCard({ student }) {
  return <article><h3>{student.name}</h3>
    <p>{student.department} | Marks: {student.marks}</p></article>;
}
function StudentList({ students }) {
  return <main>{students.map(s => <StudentCard key={s.id} student={s} />)}</main>;
}
function StudentDetails({ student }) {
  return <section><h2>{student.name}</h2><p>Email: {student.email}</p></section>;
}
export default function App() {
  const students = [
    {id:1,name:"Anu",department:"CSE",marks:88,email:"anu@example.com"},
    {id:2,name:"Ravi",department:"ECE",marks:76,email:"ravi@example.com"},
    {id:3,name:"Meena",department:"CSE",marks:92,email:"meena@example.com"},
    {id:4,name:"Arun",department:"IT",marks:69,email:"arun@example.com"},
    {id:5,name:"Sara",department:"EEE",marks:81,email:"sara@example.com"}
  ];
  return <><Header/><StudentList students={students}/><Footer/></>;
}
```
JSX lets JavaScript describe UI markup. Components are reusable functions that return JSX. Component composition means using smaller components such as StudentCard inside StudentList and App.
