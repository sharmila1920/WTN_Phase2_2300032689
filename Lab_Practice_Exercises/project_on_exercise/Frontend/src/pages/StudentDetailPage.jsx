import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { studentAPI } from '../services/api';

export default function StudentDetailPage() {
  const { id } = useParams();
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await studentAPI.getFullDetails(id);
        setDetails(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load aggregated student profile.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return <div className="spinner">Loading student details via OpenFeign...</div>;
  if (error) return <div className="banner banner-error">{error}</div>;

  const { student, courses = [], marks = [] } = details || {};
  const courseFallback = courses.some((c) => c.fallback);
  const marksFallback = marks.some((m) => m.fallback);

  return (
    <div>
      <div className="toolbar">
        <Link to="/students" className="btn btn-outline btn-sm">&larr; Back to Students</Link>
      </div>

      <div className="card" style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2 style={{ margin: '0 0 4px' }}>{student?.studentName}</h2>
            <div style={{ color: 'var(--muted)' }}>
              {student?.rollNumber} &middot; {student?.department} &middot; {student?.email}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="kpi-label">Overall Score</div>
            <div style={{ fontSize: '1.7rem', fontWeight: 700 }}>{student?.marks}%</div>
          </div>
        </div>
      </div>

      <div className="two-col">
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Department Courses (via Course Service)</h3>
          {courseFallback && (
            <div className="banner banner-warning">
              Resilience4J Circuit Breaker active: Course Service returned fallback response.
            </div>
          )}
          <ul>
            {courses.map((c, idx) => (
              <li key={c.courseId || idx} style={{ marginBottom: 8 }}>
                <strong>{c.courseCode}</strong> — {c.courseName} {c.credits ? `(${c.credits} credits)` : ''}
              </li>
            ))}
          </ul>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>Recorded Marks (via Marks Service)</h3>
          {marksFallback && (
            <div className="banner banner-warning">
              Resilience4J Circuit Breaker active: Marks Service returned fallback response.
            </div>
          )}
          {marks.length === 0 ? (
            <p style={{ color: 'var(--muted)' }}>No marks recorded yet.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Course</th><th>Sem</th><th>Total</th><th>Grade</th></tr>
                </thead>
                <tbody>
                  {marks.map((m, idx) => (
                    <tr key={m.marksId || idx}>
                      <td>{m.courseCode || m.message}</td>
                      <td>{m.semester ?? '-'}</td>
                      <td>{m.totalMarks ?? '-'}</td>
                      <td>{m.grade ? <span className="badge badge-primary">{m.grade}</span> : '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
