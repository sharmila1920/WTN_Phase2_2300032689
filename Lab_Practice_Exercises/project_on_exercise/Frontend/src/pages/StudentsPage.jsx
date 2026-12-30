import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { studentAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const EMPTY_FORM = {
  rollNumber: '',
  studentName: '',
  department: 'Computer Science',
  email: '',
  phone: '',
  gender: 'Male',
  marks: '',
};

export default function StudentsPage() {
  const { hasRole } = useAuth();
  const canEdit = hasRole('ADMIN', 'FACULTY');
  const canDelete = hasRole('ADMIN');

  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');

  const loadStudents = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await studentAPI.getAll();
      setStudents(data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch students.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const departments = ['ALL', ...new Set(students.map((s) => s.department).filter(Boolean))];
  const filtered = students.filter((s) => {
    const matchesDept = deptFilter === 'ALL' || s.department === deptFilter;
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      s.studentName?.toLowerCase().includes(q) ||
      s.rollNumber?.toLowerCase().includes(q) ||
      s.email?.toLowerCase().includes(q);
    return matchesDept && matchesSearch;
  });

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setShowModal(true);
  };

  const openEdit = (student) => {
    setEditingId(student.studentId);
    setForm({
      rollNumber: student.rollNumber || '',
      studentName: student.studentName || '',
      department: student.department || '',
      email: student.email || '',
      phone: student.phone || '',
      gender: student.gender || 'Male',
      marks: student.marks ?? '',
    });
    setFormError('');
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    const numMarks = Number(form.marks);
    if (Number.isNaN(numMarks) || numMarks < 0 || numMarks > 100) {
      setFormError('Marks must be a number between 0 and 100.');
      return;
    }

    const payload = { ...form, marks: numMarks };
    try {
      if (editingId) {
        await studentAPI.update(editingId, payload);
        setNotice('Student updated successfully.');
      } else {
        await studentAPI.create(payload);
        setNotice('Student registered and Kafka event published!');
      }
      setShowModal(false);
      await loadStudents();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not save student.');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete student "${name}"?`)) return;
    try {
      await studentAPI.remove(id);
      setNotice(`Deleted ${name}.`);
      await loadStudents();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed (Admin role required).');
    }
  };

  return (
    <div>
      {error && <div className="banner banner-error">{error}</div>}
      {notice && (
        <div className="banner banner-info">
          <span>{notice}</span>
          <button className="btn btn-sm btn-outline" onClick={() => setNotice('')}>Dismiss</button>
        </div>
      )}

      <div className="card">
        <div className="toolbar">
          <div className="toolbar-group">
            <h3 style={{ margin: 0 }}>Students Directory</h3>
            <input
              className="input"
              placeholder="Search name, roll no, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select className="select" value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
              {departments.map((d) => (
                <option key={d} value={d}>{d === 'ALL' ? 'All Departments' : d}</option>
              ))}
            </select>
          </div>
          {canEdit && (
            <button className="btn btn-primary" onClick={openAdd}>+ Register Student</button>
          )}
        </div>

        {loading ? (
          <div className="spinner">Loading students...</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Roll No</th>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Email</th>
                  <th>Marks</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan="7" style={{ textAlign: 'center', color: 'var(--muted)' }}>No students found.</td></tr>
                ) : (
                  filtered.map((s) => (
                    <tr key={s.studentId}>
                      <td><strong>{s.rollNumber}</strong></td>
                      <td>
                        <Link to={`/students/${s.studentId}`} style={{ color: 'var(--primary)', fontWeight: 600 }}>
                          {s.studentName}
                        </Link>
                      </td>
                      <td>{s.department}</td>
                      <td>{s.email}</td>
                      <td>{s.marks}</td>
                      <td>
                        <span className={`badge ${s.marks >= 40 ? 'badge-success' : 'badge-danger'}`}>
                          {s.marks >= 40 ? 'PASS' : 'FAIL'}
                        </span>
                      </td>
                      <td style={{ display: 'flex', gap: 6 }}>
                        <Link to={`/students/${s.studentId}`} className="btn btn-outline btn-sm">View</Link>
                        {canEdit && <button className="btn btn-outline btn-sm" onClick={() => openEdit(s)}>Edit</button>}
                        {canDelete && (
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s.studentId, s.studentName)}>
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>{editingId ? 'Edit Student' : 'Register New Student'}</h3>
              <button className="btn btn-outline btn-sm" onClick={() => setShowModal(false)}>Close</button>
            </div>
            {formError && <div className="banner banner-error">{formError}</div>}
            <form onSubmit={handleSave}>
              <div className="form-grid">
                <div className="form-field">
                  <label>Roll Number *</label>
                  <input className="input" required value={form.rollNumber}
                    onChange={(e) => setForm({ ...form, rollNumber: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Student Name *</label>
                  <input className="input" required value={form.studentName}
                    onChange={(e) => setForm({ ...form, studentName: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Email *</label>
                  <input type="email" className="input" required value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Department *</label>
                  <select className="select" value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}>
                    <option>Computer Science</option>
                    <option>Information Technology</option>
                    <option>Electronics &amp; Communication</option>
                    <option>Mechanical Engineering</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>Phone</label>
                  <input className="input" value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Gender</label>
                  <select className="select" value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
                <div className="form-field full">
                  <label>Marks (0 – 100) *</label>
                  <input type="number" step="0.5" min="0" max="100" className="input" required value={form.marks}
                    onChange={(e) => setForm({ ...form, marks: e.target.value })} />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editingId ? 'Save Changes' : 'Register'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
