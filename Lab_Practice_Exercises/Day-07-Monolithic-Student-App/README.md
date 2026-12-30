# Day 07 — Introduction to Microservices (Monolith vs Microservices)

## Monolithic Student Management Modules
1. **Student Module** — Registration, profile, lookup
2. **Course Module** — Catalog, credits, enrollment
3. **Marks Module** — Assessments, grades, pass/fail
4. **Department Module** — Department directory & HODs

## Module Dependencies
- `Student` depends on `Department` (`ManyToOne`) and `Course` (`ManyToMany`).
- `Marks` depends on both `Student` and `Course`.

## Monolithic Architecture Diagram
```mermaid
flowchart TB
    UI["Client / Browser"] --> App["Single Spring Boot Monolith (Port 8080)"]
    subgraph App["Monolith Modules"]
        S["Student Module"]
        C["Course Module"]
        M["Marks Module"]
        D["Department Module"]
    end
    S --> D
    S --> C
    M --> S
    M --> C
    App --> DB[("Single Shared MySQL DB")]
```

## Difference Between Monolithic & Microservices
| Feature | Monolithic | Microservices |
|---------|------------|---------------|
| Codebase | Single repository/module | Independent projects per domain |
| Scaling | Scale entire app | Scale individual services |
| Fault Tolerance | Single crash affects all | Circuit breaker isolates failures |
| Data Storage | Shared schema | Database per service |
| Deployment | All-or-nothing releases | Independent CI/CD |

## Exercise 7. Introduction to Microservices

In simple words: I first understand the difference between a single large application and a group of smaller services. I identify the main modules in the Student Management application and consider how each module can work independently.

A monolithic Student Management application can contain Student, Course, Marks and Department modules inside one deployable application. Typical dependencies: a student enrols in courses; marks are recorded for a student and course; each student belongs to a department.
```text
[Browser / UI]
      |
[Single Spring Boot Application]
  | Student Module
  | Course Module
  | Marks Module
  | Department Module
      |
   [MySQL]
```
Monolith: one deployable unit, usually one codebase and shared runtime/database; simpler to start and test, but modules are more tightly coupled and scaling/deployment are less independent. Microservices: independently deployable services communicating through APIs or events; each service owns a business capability and can scale separately, but distributed communication, monitoring, security and data consistency become more complex.
