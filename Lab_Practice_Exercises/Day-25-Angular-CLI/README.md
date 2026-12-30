# Day 25 — Angular Overview and Angular CLI

## CLI Commands
```bash
npm install -g @angular/cli
ng new student-angular-app
cd student-angular-app
ng generate component components/header
ng generate component components/footer
ng generate component components/home
ng generate component components/student
ng serve -o
```

## Project Structure Explained
- `src/` — Application source code & styles
- `src/app/` — Root component, routes, services, feature components
- `src/assets/` — Static images, icons, fonts
- `angular.json` — Angular CLI workspace build/serve configuration
- `package.json` — Dependencies & npm scripts
- `src/main.ts` — Application bootstrap entry point

## Exercise 25. Angular Overview and Angular CLI

In simple words: I install the Angular tools and create a new application using the Angular CLI. I explore the project files and create basic components that can be used to build the application pages.

```bash
npm install -g @angular/cli
ng new student-angular-app
cd student-angular-app
ng serve -o
```
- src: application source and assets.
- app: application components, services and routes.
- assets: static images and files (depending on project setup).
- angular.json: Angular workspace/build configuration.
- package.json: scripts and dependencies.
- main.ts: application bootstrap entry point.

Generate components using ng generate component header, footer, home and student. The exact generated filenames may differ between standalone and module-based Angular projects.
