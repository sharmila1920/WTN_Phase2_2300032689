# Day 22 — Routing Transitions and Node.js Basics

## Files
- [`server.js`](./server.js) — Built-in `http` module server returning student JSON (`GET /`, `GET /students`, `GET /students/:id`)
- [`modules-demo.js`](./modules-demo.js) — Demonstrates Node modules, `Buffer`, `fs`, and `Stream`

## Run Locally
```bash
node server.js
node modules-demo.js
```

## Core Concepts
- **Node modules**: Reusable CommonJS/ESM files imported via `require()` or `import`.
- **npm**: Node Package Manager managing dependencies and scripts via `package.json`.
- **Buffers**: Fixed-size raw binary memory chunks outside the V8 heap.
- **Streams**: Process large data incrementally (Readable, Writable, Duplex, Transform).
- **File system (`fs`)**: Synchronous & asynchronous file operations.

## Exercise 22. Routing Transitions and Node.js

In simple words: I practise nested routes and routes that use an ID to show a particular student. I also create a small Node.js server and learn the basic ideas behind npm, modules, buffers, streams and the file system.

```js
import { createServer } from "node:http";

const server = createServer((req, res) => {
  res.setHeader("Content-Type", "application/json");
  if (req.url === "/students" && req.method === "GET") {
    res.end(JSON.stringify([
      {id:1,name:"Anu",department:"CSE"},
      {id:2,name:"Ravi",department:"ECE"}
    ]));
  } else {
    res.statusCode = 404;
    res.end(JSON.stringify({message:"Route not found"}));
  }
});
server.listen(3000, () => console.log("Server running on http://localhost:3000"));
```
Save as server.js and run node server.js. Node modules are reusable code units; npm manages packages; Buffers represent binary data; Streams process data in chunks; the fs module reads and writes files. Dynamic React routing uses route parameters such as /students/:id and useParams() to read the ID. Nested routes render child pages through an Outlet component.
