import React, { useEffect, useState } from 'react';
import { marksAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const EMPTY_MARK = {
  studentId: 1,
  studentName: '',
  courseCode: 'CS301',
  courseName: 'Spring Boot & Microservices',
  semester: 6,
  internalMarks: 30,
  externalMarks: 50,
};

export default function MarksPage() {
  const { hasRole } = useAuth();
  const canEdit = hasRole('ADMIN', 'FACULTY');
  const [tab, setTab] = useState('marks');
  const [marks, setMarks] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_MARK);

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [mRes, nRes] = await Promise.all([marksAPI.getAll(), marksAPI.getNotifications()]);
      setMarks(mRes.data || []);
      setNotifications(nRes.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch marks & notifications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await marksAPI.create({
        ...form,
        studentId: Number(form.studentId),
        semester: Number(form.semester),
        internalMarks: Number(form.internalMarks),
        externalMarks: Number(form.externalMarks),
      });
      setShowModal(false);
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not record marks.');
    }
  };

  const previewTotal = Number(form.internalMarks || 0) + Number(form.externalMarks || 0);

  return (
    <div>
      {error && <div className="banner banner-error">{error}</div>}
      <div className="card">
        <div className="toolbar">
          <div className="tabs" style={{ margin: 0, borderBottom: 'none' }}>
            <button className={`tab-btn ${tab === 'marks' ? 'active' : ''}`} onClick={() => setTab('marks')}>
              Marks Records ({marks.length})
            </button>
            <button className={`tab-btn ${tab === 'events' ? 'active' : ''}`} onClick={() => setTab('events')}>
              Kafka Notifications ({notifications.length})
            </button>
          </div>
          {canEdit && tab === 'marks' && (
            <button className="btn btn-primary" onClick={() => { setForm(EMPTY_MARK); setShowModal(true); }}>
              + Record Marks
            </button>
          )}
        </div>

        {loading ? (
          <div className="spinner">Loading...</div>
        ) : tab === 'marks' ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student</th><th>Course</th><th>Sem</th><th>Internal</th><th>External</th><th>Total</th><th>Grade</th><th>Status</th>
                </tr>
              </thead>
              <tbody>
                {marks.map((m) => (
                  <tr key={m.marksId}>
                    <td><strong>{m.studentName}</strong> (#{m.studentId})</td>
                    <td>{m.courseCode} — {m.courseName}</td>
                    <td>{m.semester}</td>
                    <td>{m.internalMarks}</td>
                    <td>{m.externalMarks}</td>
                    <td><strong>{m.totalMarks}</strong></td>
                    <td><span className="badge badge-primary">{m.grade}</span></td>
                    <td>
                      <span className={`badge ${m.status === 'PASS' ? 'badge-success' : 'badge-danger'}`}>
                        {m.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div>
            {notifications.length === 0 ? (
              <p style={{ color: 'var(--muted)' }}>No Kafka student events received yet.</p>
            ) : (
              notifications.map((n) => (
                <div className="notification-item" key={n.notificationId}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <strong>{n.eventType}</strong>
                    <span style={{ color: 'var(--muted)', fontSize: '0.78rem' }}>{n.receivedAt}</span>
                  </div>
                  <div>{n.message}</div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>Record Student Marks</h3>
              <button className="btn btn-outline btn-sm" onClick={() => setShowModal(false)}>Close</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="form-grid">
                <div className="form-field">
                  <label>Student ID *</label>
                  <input type="number" className="input" required value={form.studentId}
                    onChange={(e) => setForm({ ...form, studentId: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Student Name *</label>
                  <input className="input" required value={form.studentName}
                    onChange={(e) => setForm({ ...form, studentName: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Course Code *</label>
                  <input className="input" required value={form.courseCode}
                    onChange={(e) => setForm({ ...form, courseCode: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Semester (1–8) *</label>
                  <input type="number" min="1" max="8" className="input" required value={form.semester}
                    onChange={(e) => setForm({ ...form, semester: e.target.value })} />
                </div>
                <div className="form-field full">
                  <label>Course Name *</label>
                  <input className="input" required value={form.courseName}
                    onChange={(e) => setForm({ ...form, courseName: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Internal (0–40) *</label>
                  <input type="number" min="0" max="40" step="0.5" className="input" required value={form.internalMarks}
                    onChange={(e) => setForm({ ...form, internalMarks: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>External (0–60) *</label>
                  <input type="number" min="0" max="60" step="0.5" className="input" required value={form.externalMarks}
                    onChange={(e) => setForm({ ...form, externalMarks: e.target.value })} />
                </div>
              </div>
              <div className="banner banner-info" style={{ marginTop: 14 }}>
                <span>Preview Total: <strong>{previewTotal}/100</strong></span>
                <span className={`badge ${previewTotal >= 40 ? 'badge-success' : 'badge-danger'}`}>
                  {previewTotal >= 40 ? 'PASS' : 'FAIL'}
                </span>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Marks</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
