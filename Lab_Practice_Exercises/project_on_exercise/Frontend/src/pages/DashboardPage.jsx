import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { courseAPI, marksAPI, studentAPI } from '../services/api';

export default function DashboardPage() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [marks, setMarks] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const [sRes, cRes, mRes, nRes] = await Promise.all([
          studentAPI.getAll(),
          courseAPI.getAll(),
          marksAPI.getAll(),
          marksAPI.getNotifications(),
        ]);
        setStudents(sRes.data || []);
        setCourses(cRes.data || []);
        setMarks(mRes.data || []);
        setNotifications(nRes.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load dashboard metrics from API Gateway (http://localhost:8080).');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <div className="spinner">Loading dashboard...</div>;

  const avgMarks = students.length
    ? (students.reduce((sum, s) => sum + Number(s.marks || 0), 0) / students.length).toFixed(1)
    : '0.0';
  const passCount = marks.filter((m) => m.status === 'PASS').length;
  const passRate = marks.length ? Math.round((passCount / marks.length) * 100) : 0;

  const deptCounts = students.reduce((acc, s) => {
    const key = s.department || 'Unassigned';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
  const maxDeptCount = Math.max(1, ...Object.values(deptCounts));

  return (
    <div>
      {error && <div className="banner banner-error">{error}</div>}

      <div className="kpi-grid">
        <div className="card">
          <div className="kpi-label">Total Students</div>
          <div className="kpi-value">{students.length}</div>
          <div className="kpi-sub">Registered across departments</div>
        </div>
        <div className="card">
          <div className="kpi-label">Active Courses</div>
          <div className="kpi-value">{courses.length}</div>
          <div className="kpi-sub">Course Service catalog</div>
        </div>
        <div className="card">
          <div className="kpi-label">Average Marks</div>
          <div className="kpi-value">{avgMarks}%</div>
          <div className="kpi-sub">Overall student score</div>
        </div>
        <div className="card">
          <div className="kpi-label">Pass Rate</div>
          <div className="kpi-value">{passRate}%</div>
          <div className="kpi-sub">{passCount} of {marks.length} records passed</div>
        </div>
      </div>

      <div className="two-col">
        <div className="card">
          <div className="toolbar">
            <h3 style={{ margin: 0 }}>Department Distribution</h3>
            <Link to="/students" className="btn btn-outline btn-sm">Manage Students</Link>
          </div>
          {Object.keys(deptCounts).length === 0 ? (
            <p style={{ color: 'var(--muted)' }}>No student data available yet.</p>
          ) : (
            Object.entries(deptCounts).map(([dept, count]) => (
              <div className="bar-row" key={dept}>
                <div className="bar-label" title={dept}>{dept}</div>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${(count / maxDeptCount) * 100}%` }} />
                </div>
                <strong>{count}</strong>
              </div>
            ))
          )}
        </div>

        <div className="card">
          <div className="toolbar">
            <h3 style={{ margin: 0 }}>Recent Kafka Events</h3>
            <Link to="/marks" className="btn btn-outline btn-sm">View All</Link>
          </div>
          {notifications.length === 0 ? (
            <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
              No Kafka events consumed yet. Register a student to trigger <code>student-events</code>.
            </p>
          ) : (
            notifications.slice(0, 5).map((n) => (
              <div className="notification-item" key={n.notificationId}>
                <div><strong>{n.eventType}</strong></div>
                <div>{n.message}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
