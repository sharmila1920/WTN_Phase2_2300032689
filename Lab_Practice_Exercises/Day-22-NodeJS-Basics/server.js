const http = require('http');

const students = [
  { studentId: 1, studentName: 'Aarav Patel', department: 'Computer Science', marks: 92.5 },
  { studentId: 2, studentName: 'Diya Nair', department: 'Information Technology', marks: 88.0 },
  { studentId: 3, studentName: 'Sneha Reddy', department: 'Computer Science', marks: 95.0 },
];

const server = http.createServer((req, res) => {
  if (req.url === '/' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('Welcome to the WTN Node.js HTTP Server! Try GET /students or /students/1');
    return;
  }

  if (req.url === '/students' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(students, null, 2));
    return;
  }

  const match = req.url.match(/^\/students\/(\d+)$/);
  if (match && req.method === 'GET') {
    const id = Number(match[1]);
    const student = students.find((s) => s.studentId === id);
    res.writeHead(student ? 200 : 404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(student || { error: 'Student not found' }));
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Route not found' }));
});

const PORT = process.env.PORT || 3001;
if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Node.js Student JSON Server running at http://localhost:${PORT}`);
  });
}

module.exports = { server, students };
