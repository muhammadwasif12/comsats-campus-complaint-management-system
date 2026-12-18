import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';

export default function ComplaintForm() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ categoryId: '', title: '', description: '', location: '', priority: 'Medium' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  useEffect(() => { api('/categories').then((data) => setCategories(data.categories)).catch((err) => setError(err.message)); }, []);
  async function submit(event) {
    event.preventDefault();
    setError('');
    if (!form.categoryId || !form.title.trim() || !form.description.trim() || !form.location.trim()) return setError('Please complete every required field.');
    if (form.title.trim().length > 100 || form.description.trim().length > 1000 || form.location.trim().length > 100) return setError('One or more fields exceed the allowed length.');
    setBusy(true);
    try {
      const data = await api('/complaints', { method: 'POST', body: JSON.stringify({ ...form, categoryId: Number(form.categoryId) }) });
      navigate(`/complaints/${data.complaint.id}`, { state: { message: 'Your complaint has been submitted.' } });
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <main className="page narrow"><div className="page-heading"><div><p className="eyebrow">STUDENT PORTAL</p><h1>Submit a complaint</h1><p className="muted">Describe the issue so the campus team can follow up.</p></div><Link className="text-link" to="/complaints">My complaints</Link></div>
    <section className="panel form-panel">{error && <div className="notice error" role="alert">{error}</div>}<form onSubmit={submit}>
      <label>Facility category<select required value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}><option value="">Choose a category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
      <label>Complaint title<input required maxLength="100" placeholder="Briefly describe the issue" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /><small>{form.title.length}/100 characters</small></label>
      <label>Description<textarea required maxLength="1000" rows="5" placeholder="Add details that will help the maintenance team" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /><small>{form.description.length}/1000 characters</small></label>
      <label>Campus location<input required maxLength="100" placeholder="Building, room, or area" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></label>
      <label>Priority<select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}><option>Low</option><option>Medium</option><option>High</option></select></label>
      <div className="form-actions"><Link className="button secondary" to="/complaints">Cancel</Link><button className="button" disabled={busy}>{busy ? 'Submitting…' : 'Submit complaint'}</button></div>
    </form></section>
  </main>;
}
