import React, { useEffect, useState } from 'react';
import { courseAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const EMPTY_COURSE = {
  courseCode: '',
  courseName: '',
  department: 'Computer Science',
  credits: 4,
  instructor: '',
  description: '',
  maxCapacity: 60,
};

export default function CoursesPage() {
  const { hasRole } = useAuth();
  const canManage = hasRole('ADMIN', 'FACULTY');
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_COURSE);

  const loadCourses = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await courseAPI.getAll();
      setCourses(data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load courses.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadCourses(); }, []);

  const openAdd = () => { setEditingId(null); setForm(EMPTY_COURSE); setShowModal(true); };
  const openEdit = (c) => { setEditingId(c.courseId); setForm({ ...c }); setShowModal(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = { ...form, credits: Number(form.credits), maxCapacity: Number(form.maxCapacity) };
    try {
      if (editingId) await courseAPI.update(editingId, payload);
      else await courseAPI.create(payload);
      setShowModal(false);
      await loadCourses();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save course.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this course?')) return;
    await courseAPI.remove(id);
    await loadCourses();
  };

  return (
    <div>
      {error && <div className="banner banner-error">{error}</div>}
      <div className="card">
        <div className="toolbar">
          <h3 style={{ margin: 0 }}>Course Catalog</h3>
          {canManage && <button className="btn btn-primary" onClick={openAdd}>+ Add Course</button>}
        </div>

        {loading ? (
          <div className="spinner">Loading courses...</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Code</th><th>Course Name</th><th>Department</th><th>Credits</th><th>Instructor</th><th>Capacity</th>
                  {canManage && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {courses.map((c) => (
                  <tr key={c.courseId}>
                    <td><span className="badge badge-primary">{c.courseCode}</span></td>
                    <td><strong>{c.courseName}</strong></td>
                    <td>{c.department}</td>
                    <td>{c.credits}</td>
                    <td>{c.instructor}</td>
                    <td>{c.maxCapacity}</td>
                    {canManage && (
                      <td style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-outline btn-sm" onClick={() => openEdit(c)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c.courseId)}>Delete</button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>{editingId ? 'Edit Course' : 'Add New Course'}</h3>
              <button className="btn btn-outline btn-sm" onClick={() => setShowModal(false)}>Close</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="form-grid">
                <div className="form-field">
                  <label>Course Code *</label>
                  <input className="input" required value={form.courseCode}
                    onChange={(e) => setForm({ ...form, courseCode: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Credits (1–6) *</label>
                  <input type="number" min="1" max="6" className="input" required value={form.credits}
                    onChange={(e) => setForm({ ...form, credits: e.target.value })} />
                </div>
                <div className="form-field full">
                  <label>Course Name *</label>
                  <input className="input" required value={form.courseName}
                    onChange={(e) => setForm({ ...form, courseName: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Department *</label>
                  <input className="input" required value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Instructor *</label>
                  <input className="input" required value={form.instructor}
                    onChange={(e) => setForm({ ...form, instructor: e.target.value })} />
                </div>
                <div className="form-field full">
                  <label>Description</label>
                  <input className="input" value={form.description || ''}
                    onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Course</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
