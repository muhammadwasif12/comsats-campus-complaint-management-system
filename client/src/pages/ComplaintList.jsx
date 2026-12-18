import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { ComplaintRows } from '../App.jsx';

export default function ComplaintList({ role }) {
  const isAdmin = role === 'admin';
  const [complaints, setComplaints] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ status: '', category: '', priority: '', search: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => { if (isAdmin) api('/categories').then((data) => setCategories(data.categories)).catch((err) => setError(err.message)); }, [isAdmin]);
  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
    api(isAdmin ? `/admin/complaints?${params}` : '/complaints/mine')
      .then((data) => { if (active) { setComplaints(data.complaints); setError(''); } })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [isAdmin, filters]);
  function update(key, value) { setFilters((current) => ({ ...current, [key]: value })); }
  return <main className="page"><div className="page-heading"><div><p className="eyebrow">{isAdmin ? 'ADMINISTRATION' : 'STUDENT PORTAL'}</p><h1>{isAdmin ? 'All complaints' : 'My complaints'}</h1><p className="muted">{isAdmin ? 'Filter and review campus maintenance requests.' : 'Your submissions and their latest progress.'}</p></div>{!isAdmin && <Link className="button" to="/complaints/new">New complaint</Link>}</div>
    {isAdmin && <section className="panel filters"><label>Title search<input placeholder="Search complaint titles" value={filters.search} onChange={(e) => update('search', e.target.value)} /></label><label>Status<select value={filters.status} onChange={(e) => update('status', e.target.value)}><option value="">All statuses</option>{['Pending', 'In Progress', 'Resolved', 'Rejected'].map((s) => <option key={s}>{s}</option>)}</select></label><label>Category<select value={filters.category} onChange={(e) => update('category', e.target.value)}><option value="">All categories</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>Priority<select value={filters.priority} onChange={(e) => update('priority', e.target.value)}><option value="">All priorities</option>{['Low', 'Medium', 'High'].map((p) => <option key={p}>{p}</option>)}</select></label></section>}
    {error && <div className="notice error">{error}</div>}
    <section className="panel list-panel">{loading ? <div className="loading-inline">Loading complaints…</div> : complaints.length ? <ComplaintRows complaints={complaints} /> : <div className="empty-state"><h2>No complaints found</h2><p>{isAdmin ? 'Try adjusting the filters.' : 'When you submit a complaint, it will appear here.'}</p></div>}</section>
  </main>;
}
