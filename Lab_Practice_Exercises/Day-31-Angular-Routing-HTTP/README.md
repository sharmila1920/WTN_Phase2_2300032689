# Day 31 — Angular Routing and REST API Integration

## Exercise 31. Angular Routing and REST API Integration

In simple words: I configure routes for the home page, student list, student details and registration page. I use HttpClient to call the Spring Boot APIs and display the records returned from the database.

```ts
export const routes: Routes = [
  {path:'home', component:HomeComponent},
  {path:'students', component:StudentListComponent},
  {path:'students/:id', component:StudentDetailsComponent},
  {path:'add-student', component:AddStudentComponent},
  {path:'', redirectTo:'home', pathMatch:'full'}
];
@Injectable({providedIn:'root'})
export class StudentApiService {
  private url = 'http://localhost:8080/students';
  constructor(private http: HttpClient) {}
  getStudents() { return this.http.get<Student[]>(this.url); }
  getStudent(id:number) { return this.http.get<Student>(`${this.url}/${id}`); }
  addStudent(s:Student) { return this.http.post<Student>(this.url,s); }
  updateStudent(id:number,s:Student) { return this.http.put<Student>(`${this.url}/${id}`,s); }
  deleteStudent(id:number) { return this.http.delete<void>(`${this.url}/${id}`); }
}
```
Configure provideRouter(routes) and provideHttpClient() in the application providers (or import RouterModule/HttpClientModule in module-based applications). Add RouterLink to navigation and RouterOutlet to the shell template. Read dynamic IDs with ActivatedRoute. Subscribe to API calls or use the async pipe, and show loading/error states. Ensure Spring Boot CORS allows the Angular development origin.
