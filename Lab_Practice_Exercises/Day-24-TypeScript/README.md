# Day 24 — TypeScript Fundamentals

Covers variables, data types, arrays, functions, loops, conditions, `Student` class, `GraduateStudent` inheritance, `IStudent` interface, and displaying an array of student objects.

## Run
```bash
# Node.js 22+/24 runs TypeScript directly:
node student.ts

# Or compile with tsc:
npm install -g typescript
tsc && node dist/student.js
```

## Exercise 24. TypeScript Fundamentals

In simple words: I practise the main TypeScript features, including variables, data types, arrays, functions, conditions and loops. I create a Student class and use inheritance and interfaces to organise the code with clear types.

```ts
let studentName: string = "Anu";
let studentId: number = 101;
let active: boolean = true;
let marks: number[] = [80, 90, 85];

function average(values: number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

class Student {
  constructor(public id: number, public name: string, public department: string) {}
  display(): string {
    return `${this.id} - ${this.name} - ${this.department}`;
  }
}
class ResearchStudent extends Student {
  constructor(id:number, name:string, department:string, public topic:string) {
    super(id, name, department);
  }
}
interface Person {
  id: number;
  name: string;
}
const people: Person[] = [{id:1,name:"Anu"}];
const students: Student[] = [
  new Student(1,"Anu","CSE"),
  new Student(2,"Ravi","ECE")
];
students.forEach(s => console.log(s.display()));
```
Install with npm install -g typescript and compile using tsc filename.ts. Variables have declared types; arrays store values of a type; functions declare parameter and return types; classes provide properties/constructors/methods; inheritance reuses a base class; interfaces define object contracts.
