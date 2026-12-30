# WTN Phase 2 — Full Stack Practice & Capstone Project

**Repository:** `WTN_Phase2_RollNumber` *(rename `RollNumber` to your actual roll number before submitting to GitHub)*

Complete Wipro TalentNext (WTN) Phase 2 submission covering:
- **Backend Hands-On Lab Exercises** (Spring Boot, REST, Data JPA, Validation, Testing, OpenAPI, Microservices, Eureka, Gateway, Resilience4J, Kafka, GenAI)
- **React JS & Node.js Hands-On Lab Exercises** (Vite, JSX, Props/State, Events/Refs/Lifecycle, Forms, HOC & Render Props, Router & Context API, Node.js HTTP/FS/Streams, Backend Integration)
- **TypeScript & Angular Hands-On Lab Exercises** (TypeScript OOP/Interfaces, Angular CLI, Data Binding, Directives/Pipes, Component Communication, Lifecycle Hooks, Services/DI, Routing/HTTP, Forms, Angular Material)
- **Capstone Project** — End-to-End Student Management Microservices Application (Spring Cloud + JWT RBAC + MySQL + Kafka + Resilience4J + React Frontend)

---

## Repository Structure

```text
WTN_Phase2_RollNumber/
├── Lab_Practice_Exercises/
│   ├── Day-01-Spring-REST/
│   ├── Day-02-Spring-Data-JPA/
│   ├── Day-03-JPA-Advanced/
│   ├── Day-04-Exception-Handling/
│   ├── Day-05-Spring-Testing/
│   ├── Day-06-OpenAPI-Swagger/
│   ├── Day-07-Monolithic-Student-App/
│   ├── Day-08-Microservices-Conversion/
│   ├── Day-09-Eureka-OpenFeign/
│   ├── Day-10-API-Gateway/
│   ├── Day-11-Resilience4J/
│   ├── Day-12-Apache-Kafka/
│   ├── Day-13-GenAI-Backend-Evaluation/
│   ├── Day-14-React-Setup/
│   ├── Day-15-React-Components/
│   ├── Day-16-React-Props-State/
│   ├── Day-17-React-Events-Refs-Lifecycle/
│   ├── Day-18-React-Forms/
│   ├── Day-19-React-HOC-RenderProps/
│   ├── Day-20-React-Router-Context/
│   ├── Day-21-NodeJS-Basics/
│   ├── Day-22-React-Backend-Integration/
│   ├── Day-24-TypeScript/
│   ├── Day-25-Angular-CLI/
│   ├── Day-26-Angular-Components-Binding/
│   ├── Day-27-Angular-Directives-Pipes/
│   ├── Day-28-Angular-Component-Communication/
│   ├── Day-29-Angular-Lifecycle/
│   ├── Day-30-Angular-Services-DI/
│   ├── Day-31-Angular-Routing-HTTP/
│   ├── Day-32-Angular-Forms/
│   └── Day-33-Angular-Material-Dashboard/
├── Capstone_Project/
│   ├── Frontend/               # React 18 + Vite + Axios + JWT RBAC UI
│   ├── Backend/                # Spring Boot 3.2 / Spring Cloud 2023 Microservices
│   │   ├── eureka-server/      # Port 8761
│   │   ├── api-gateway/        # Port 8080
│   │   ├── student-service/    # Port 8081 (Auth/JWT, Students, OpenFeign, Resilience4J, Kafka Producer)
│   │   ├── course-service/     # Port 8082 (Courses CRUD)
│   │   └── marks-service/      # Port 8083 (Marks CRUD, Kafka Consumer & Notifications)
│   ├── database/               # MySQL schemas, seed data & verification queries
│   ├── documentation/          # Architecture diagrams, API docs, Postman collection, GenAI notes
│   └── README.md
├── .gitignore
└── README.md
```

---

## Daily Practical Evaluation Rubric (10 Marks)

| Evaluation Criteria          | Marks |
|------------------------------|-------|
| Program implementation       | 4     |
| Successful execution         | 2     |
| Output and screenshots       | 1     |
| Understanding and explanation| 2     |
| GitHub submission            | 1     |
| **Total**                    | **10**|

---

## Prerequisites to Run Locally

| Component        | Recommended Version |
|------------------|---------------------|
| JDK              | 17 or 21            |
| Apache Maven     | 3.9+                |
| Node.js & npm    | Node 18+ (24 LTS tested) |
| MySQL Server     | 8.0+ (or Docker)    |
| Apache Kafka     | 3.6+ (via Docker Compose) |
| Git              | Latest              |
| Postman          | Desktop / Web       |
| Angular CLI      | `npm i -g @angular/cli` (for Day 25–33) |

---

## Quick Start — Capstone Project

1. **Start infrastructure (MySQL + Kafka + Zookeeper):**
   ```bash
   cd Capstone_Project/Backend
   docker compose up -d
   ```
   *(Or run local MySQL and execute `Capstone_Project/database/01_init_databases.sql` and `02_seed_data.sql`.)*

2. **Start Spring Boot microservices in order:**
   ```bash
   mvn -f Capstone_Project/Backend/pom.xml clean package -DskipTests
   # Terminal 1: eureka-server   (8761)
   # Terminal 2: course-service  (8082)
   # Terminal 3: marks-service   (8083)
   # Terminal 4: student-service (8081)
   # Terminal 5: api-gateway     (8080)
   ```

3. **Start React Frontend:**
   ```bash
   cd Capstone_Project/Frontend
   npm install
   npm run dev
   ```

4. **Test APIs:** Import `Capstone_Project/documentation/WTN_Student_Management.postman_collection.json` into Postman.

5. **Run Node.js Lab Exercises immediately (no DB required):**
   ```bash
   node Lab_Practice_Exercises/Day-21-NodeJS-Basics/server.js
   node Lab_Practice_Exercises/Day-21-NodeJS-Basics/modules-demo.js
   ```

---

## GitHub Submission Steps

```bash
git init
git add .
git commit -m "Complete WTN Phase 2 Lab Practice Exercises and Capstone Project"
git branch -M main
git remote add origin https://github.com/<your-username>/WTN_Phase2_<RollNumber>.git
git push -u origin main
```
