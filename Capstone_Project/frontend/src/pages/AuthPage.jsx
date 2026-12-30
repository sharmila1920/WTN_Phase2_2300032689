import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sprout, Tractor, Store, ShoppingBag, Truck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const ROLES = [
  { id: 'FARMER', label: 'Farmer', desc: 'List crops & manage stock', icon: Tractor },
  { id: 'RETAILER', label: 'Retailer', desc: 'Buy in bulk for stores', icon: Store },
  { id: 'CUSTOMER', label: 'Customer', desc: 'Fresh farm produce direct', icon: ShoppingBag },
  { id: 'WHOLESALER', label: 'Wholesaler', desc: 'High-volume mandi orders', icon: Truck },
];

const DEMO_ACCOUNTS = [
  { label: 'Farmer (Ramesh)', email: 'ramesh@agridirect.in', pass: 'Farmer@123', role: 'FARMER' },
  { label: 'Retailer (Anita)', email: 'anita@freshmart.in', pass: 'Retailer@123', role: 'RETAILER' },
  { label: 'Customer (Vikram)', email: 'vikram@gmail.com', pass: 'Customer@123', role: 'CUSTOMER' },
];

export default function AuthPage({ mode = 'login' }) {
  const isRegister = mode === 'register';
  const { login, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    location: '',
    role: 'FARMER',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const user = isRegister
        ? await register(form)
        : await login(form.email, form.password);
      showToast(`Welcome, ${user.fullName}!`);
      navigate(user.role === 'FARMER' ? '/farmer/dashboard' : '/marketplace');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const quickLogin = async (acct) => {
    setError('');
    setBusy(true);
    try {
      const user = await login(acct.email, acct.pass);
      showToast(`Signed in as ${user.fullName} (${user.role})`);
      navigate(user.role === 'FARMER' ? '/farmer/dashboard' : '/marketplace');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container page-section" style={{ maxWidth: 960 }}>
      <div className="card" style={{ overflow: 'hidden', display: 'grid', gridTemplateColumns: '0.9fr 1.1fr' }}>
        <div style={{ background: 'linear-gradient(155deg, var(--green-950), var(--green-800))', color: '#fff', padding: 38, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div className="brand" style={{ color: '#fff', marginBottom: 24 }}>
              <div className="brand-mark"><Sprout size={20} /></div>
              <span>AgriDirect</span>
            </div>
            <h2 className="display-title" style={{ fontSize: '2rem', marginBottom: 12 }}>
              Trade direct. Grow stronger.
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.82)', fontSize: '0.92rem' }}>
              Protected by Spring Security, BCrypt hashing &amp; JWT validation at the Spring Cloud API Gateway.
            </p>
          </div>

          <div style={{ marginTop: 32 }}>
            <div style={{ fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#fde68a', fontWeight: 700, marginBottom: 10 }}>
              1-Click Demo Credentials (Viva)
            </div>
            <div style={{ display: 'grid', gap: 8 }}>
              {DEMO_ACCOUNTS.map((acct) => (
                <button
                  key={acct.email}
                  type="button"
                  disabled={busy}
                  onClick={() => quickLogin(acct)}
                  style={{
                    textAlign: 'left',
                    padding: '10px 14px',
                    borderRadius: 12,
                    background: 'rgba(255,255,255,0.1)',
                    border: '1px solid rgba(255,255,255,0.18)',
                    color: '#fff',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '0.84rem',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700 }}>{acct.label}</div>
                    <div style={{ fontSize: '0.74rem', opacity: 0.78 }}>{acct.email}</div>
                  </div>
                  <span className="pill pill-amber">{acct.role}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: 38, display: 'grid', gap: 14 }}>
          <div>
            <h1 className="display-title" style={{ fontSize: '1.85rem', marginBottom: 4 }}>
              {isRegister ? 'Create your account' : 'Welcome back'}
            </h1>
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.88rem' }}>
              {isRegister ? 'Already registered? ' : 'New to AgriDirect? '}
              <Link to={isRegister ? '/login' : '/register'} style={{ color: 'var(--green-800)', fontWeight: 700 }}>
                {isRegister ? 'Sign in' : 'Join the marketplace'}
              </Link>
            </p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          {isRegister && (
            <>
              <div className="field">
                <label>I am registering as</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {ROLES.map(({ id, label, desc, icon: Icon }) => (
                    <button
                      type="button"
                      key={id}
                      onClick={() => setForm({ ...form, role: id })}
                      style={{
                        textAlign: 'left',
                        padding: 10,
                        borderRadius: 10,
                        border: `2px solid ${form.role === id ? 'var(--green-800)' : 'var(--border)'}`,
                        background: form.role === id ? 'var(--green-50)' : '#fff',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: '0.84rem' }}>
                        <Icon size={14} /> {label}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--ink-muted)' }}>{desc}</div>
                    </button>
                  ))}
                </div>
              </div>
              <div className="field"><label>Full Name</label><input className="input" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></div>
            </>
          )}

          <div className="field"><label>Email Address</label><input type="email" className="input" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div className="field"><label>Password</label><input type="password" className="input" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>

          {isRegister && (
            <div className="grid-2">
              <div className="field"><label>Phone</label><input className="input" placeholder="+91-98xxxxxxxx" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              <div className="field"><label>City / District</label><input className="input" placeholder="e.g. Thanjavur" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></div>
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-lg" disabled={busy} style={{ marginTop: 6 }}>
            {busy ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
