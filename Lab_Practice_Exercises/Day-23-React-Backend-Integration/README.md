# Day 23 — ReactJS Evaluation and Backend Integration

Complete Axios integration connecting React to Spring Boot REST APIs is implemented in **`Capstone_Project/Frontend/`**:
- API client & JWT interceptor: [`api.js`](../../Capstone_Project/Frontend/src/services/api.js)
- Student Registration, List, Update, Delete, Search + loading/error states: [`StudentsPage.jsx`](../../Capstone_Project/Frontend/src/pages/StudentsPage.jsx)
- Course Catalog CRUD: [`CoursesPage.jsx`](../../Capstone_Project/Frontend/src/pages/CoursesPage.jsx)
- Marks & Kafka Notifications: [`MarksPage.jsx`](../../Capstone_Project/Frontend/src/pages/MarksPage.jsx)

## Exercise 23. React Evaluation and Backend Integration

In simple words: I connect the React frontend to the Spring Boot APIs. The interface can add, display, edit, delete and search student records. I also show loading information and useful error messages when a request is being processed or fails.

```js
const API = "http://localhost:8080/students";

async function getStudents() {
  const response = await fetch(API);
  if (!response.ok) throw new Error("Unable to load students");
  return response.json();
}

async function createStudent(student) {
  const response = await fetch(API, {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify(student)
  });
  if (!response.ok) throw new Error("Student creation failed");
  return response.json();
}

async function updateStudent(id, student) {
  const response = await fetch(`${API}/${id}`, {
    method:"PUT", headers:{"Content-Type":"application/json"},
    body:JSON.stringify(student)
  });
  if (!response.ok) throw new Error("Student update failed");
  return response.json();
}

async function deleteStudent(id) {
  const response = await fetch(`${API}/${id}`, {method:"DELETE"});
  if (!response.ok) throw new Error("Student deletion failed");
}
```
Build a React page that calls these functions from useEffect or event handlers. Maintain loading, error and student-list state. Add search by filtering the fetched list or calling a backend search endpoint. Configure backend CORS to allow the Vite origin (commonly http://localhost:5173). Test create, list, update, delete and search in the browser and Postman.
