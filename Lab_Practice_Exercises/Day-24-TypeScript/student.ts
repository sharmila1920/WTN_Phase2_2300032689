// Day 24 — TypeScript Fundamentals
// Covers: Variables, Data Types, Arrays, Functions, Loops, Conditions,
//         Classes, Inheritance, Interfaces, and Array of Objects.

// 1. Variables & data types
const institute: string = "Wipro TalentNext";
const batchYear: number = 2026;
const isActive: boolean = true;
const departments: string[] = ["Computer Science", "IT", "ECE", "Mechanical"];

// 2. Function with typed parameters & return type
function calculateGrade(marks: number): string {
  if (marks >= 90) return "A+";
  if (marks >= 80) return "A";
  if (marks >= 70) return "B+";
  if (marks >= 60) return "B";
  if (marks >= 40) return "PASS";
  return "FAIL";
}

// 3. Interface
interface IStudent {
  studentId: number;
  studentName: string;
  department: string;
  marks: number;
  displayDetails(): void;
}

// 4. Class implementing interface
class Student implements IStudent {
  studentId: number;
  studentName: string;
  department: string;
  marks: number;

  constructor(studentId: number, studentName: string, department: string, marks: number) {
    this.studentId = studentId;
    this.studentName = studentName;
    this.department = department;
    this.marks = marks;
  }

  getGrade(): string {
    return calculateGrade(this.marks);
  }

  displayDetails(): void {
    console.log(
      `[#${this.studentId}] ${this.studentName} | ${this.department} | Marks: ${this.marks} | Grade: ${this.getGrade()}`
    );
  }
}

// 5. Inheritance
class GraduateStudent extends Student {
  thesisTopic: string;

  constructor(id: number, name: string, dept: string, marks: number, thesisTopic: string) {
    super(id, name, dept, marks);
    this.thesisTopic = thesisTopic;
  }

  override displayDetails(): void {
    console.log(
      `[Grad #${this.studentId}] ${this.studentName} | ${this.department} | Marks: ${this.marks} | Thesis: "${this.thesisTopic}"`
    );
  }
}

// 6. Array of Student objects & loop
console.log(`=== ${institute} (${batchYear}) | Active: ${isActive} ===`);
console.log("Departments:", departments.join(", "));

const students: Student[] = [
  new Student(1, "Aarav Patel", "Computer Science", 92.5),
  new Student(2, "Diya Nair", "IT", 88.0),
  new Student(3, "Rohan Kulkarni", "ECE", 76.5),
  new Student(4, "Kabir Verma", "Mechanical", 38.0),
  new GraduateStudent(5, "Sneha Reddy", "Computer Science", 95.0, "Event-Driven Microservices"),
];

for (const s of students) {
  s.displayDetails();
}

const topScorers = students.filter((s) => s.marks >= 85);
console.log(`Top scorers (>=85): ${topScorers.length}`);
