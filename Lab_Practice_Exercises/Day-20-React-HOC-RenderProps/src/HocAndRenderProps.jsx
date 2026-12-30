import React, { useEffect } from 'react';

// Higher Order Component
export function withLogger(WrappedComponent) {
  return function WithLoggerComponent(props) {
    useEffect(() => {
      console.log(`[withLogger] Mounted ${WrappedComponent.name} with props:`, props);
    }, [props]);
    return <WrappedComponent {...props} />;
  };
}

export function StudentList({ items = ['Aarav', 'Diya', 'Sneha'] }) {
  return <ul>{items.map((name) => <li key={name}>{name}</li>)}</ul>;
}

export function CourseList({ items = ['Spring Boot', 'React', 'Kafka'] }) {
  return <ul>{items.map((course) => <li key={course}>{course}</li>)}</ul>;
}

export const LoggedStudentList = withLogger(StudentList);
export const LoggedCourseList = withLogger(CourseList);

// Render Props pattern
export function DataProvider({ data, render }) {
  return <div className="data-provider">{render(data)}</div>;
}
