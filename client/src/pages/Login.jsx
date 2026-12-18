import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';

export default function Login({ onLogin }) {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  async function submit(event) {
    event.preventDefault();
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setError('Enter a valid email address.');
    if (!form.password) return setError('Enter your password.');
    setBusy(true);
    try { const data = await api('/auth/login', { method: 'POST', body: JSON.stringify(form) }); onLogin(data.user); navigate('/'); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <main className="auth-layout"><section className="auth-intro"><p className="eyebrow">COMSATS UNIVERSITY ISLAMABAD</p><h1>A better campus starts with being heard.</h1><p>Report facility issues, track progress, and help keep Sahiwal Campus working for everyone.</p><div className="intro-note">Classrooms · Laboratories · Campus facilities</div></section>
    <section className="panel auth-panel"><p className="eyebrow">WELCOME BACK</p><h2>Sign in to your account</h2><p className="muted">Use your campus account to continue.</p>
      {error && <div className="notice error" role="alert">{error}</div>}
      <form onSubmit={submit}><label>Email address<input type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label><label>Password<input type="password" autoComplete="current-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label><button className="button full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button></form>
      <p className="auth-switch">New student? <Link to="/register">Create a student account</Link></p>
    </section>
  </main>;
}
