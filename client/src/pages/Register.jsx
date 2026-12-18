import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';

export default function Register({ onRegister }) {
  const [form, setForm] = useState({ name: '', email: '', regNo: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  async function submit(event) {
    event.preventDefault();
    setError('');
    if (!form.name.trim()) return setError('Enter your name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setError('Enter a valid email address.');
    if (form.password.length < 6) return setError('Password must be at least 6 characters.');
    setBusy(true);
    try { const data = await api('/auth/register', { method: 'POST', body: JSON.stringify(form) }); onRegister(data.user); navigate('/'); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <main className="narrow auth-register"><section className="panel auth-panel"><p className="eyebrow">STUDENT ACCESS</p><h1>Create your account</h1><p className="muted">Registration is available for students.</p>
    {error && <div className="notice error" role="alert">{error}</div>}
    <form onSubmit={submit}><label>Full name<input required maxLength="100" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><label>Campus email<input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label><label>Registration number <span className="optional">(optional)</span><input maxLength="30" value={form.regNo} onChange={(e) => setForm({ ...form, regNo: e.target.value })} /></label><label>Password<input type="password" required minLength="6" autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label><button className="button full" disabled={busy}>{busy ? 'Creating account…' : 'Create student account'}</button></form>
    <p className="auth-switch">Already registered? <Link to="/login">Sign in</Link></p>
  </section></main>;
}
