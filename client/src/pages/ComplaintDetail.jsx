import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { Notice, Priority, Status, formatDate } from '../App.jsx';

export default function ComplaintDetail({ role }) {
  const { id } = useParams();
  const isAdmin = role === 'admin';
  const location = useLocation();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [history, setHistory] = useState([]);
  const [status, setStatus] = useState('');
  const [remark, setRemark] = useState('');
  const [message, setMessage] = useState(location.state?.message || '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    api(isAdmin ? `/admin/complaints/${id}` : `/complaints/${id}`)
      .then((data) => { if (active) { setComplaint(data.complaint); setHistory(data.history); setStatus(data.complaint.status); } })
      .catch((err) => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [id, isAdmin]);
  async function updateStatus(event) {
    event.preventDefault();
    setError(''); setMessage(''); setBusy(true);
    try {
      await api(`/admin/complaints/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status, remark }) });
      const data = await api(`/admin/complaints/${id}`);
      setComplaint(data.complaint); setHistory(data.history); setMessage('Complaint status updated.');
      setRemark('');
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  if (error && !complaint) return <main className="page narrow"><Notice kind="error">{error}</Notice><button className="text-button" onClick={() => navigate(-1)}>Go back</button></main>;
  if (!complaint) return <div className="loading">Loading complaint…</div>;
  return <main className="page narrow"><div className="page-heading"><div><p className="eyebrow">{isAdmin ? 'ADMINISTRATION' : 'STUDENT PORTAL'} · COMPLAINT #{complaint.id}</p><h1>{complaint.title}</h1><p className="muted">Submitted {formatDate(complaint.created_at)} · {complaint.location}</p></div><Link className="text-link" to={isAdmin ? '/admin/complaints' : '/complaints'}>← Back to complaints</Link></div>
    {message && <Notice>{message}</Notice>}{error && <Notice kind="error">{error}</Notice>}
    <section className="panel detail-panel"><div className="detail-top"><Status value={complaint.status} /><Priority value={complaint.priority} /></div><div className="detail-grid"><div><span className="field-name">Category</span><strong>{complaint.category}</strong></div><div><span className="field-name">Location</span><strong>{complaint.location}</strong></div>{isAdmin && <div><span className="field-name">Submitted by</span><strong>{complaint.student_name}</strong><small>{complaint.student_email}</small></div>}</div><div className="description"><span className="field-name">Description</span><p>{complaint.description}</p></div>
    </section>
    {isAdmin && <section className="panel form-panel status-form"><h2>Update status</h2><form onSubmit={updateStatus}><label>New status<select value={status} onChange={(e) => setStatus(e.target.value)}>{['Pending', 'In Progress', 'Resolved', 'Rejected'].map((s) => <option key={s}>{s}</option>)}</select></label><label>Remark <span className="optional">(optional, max 500 characters)</span><textarea rows="3" maxLength="500" value={remark} onChange={(e) => setRemark(e.target.value)} placeholder="Add an update for the student" /></label><button className="button" disabled={busy}>{busy ? 'Saving…' : 'Save status update'}</button></form></section>}
    <section className="panel timeline-panel"><h2>Status history</h2>{history.length === 0 ? <p className="muted">No status updates yet.</p> : <ol className="timeline">{history.map((item) => <li key={item.id}><span className="timeline-dot" /><div className="timeline-content"><div><Status value={item.new_status} /><time>{formatDate(item.changed_at)}</time></div><p>{item.remark || 'Status updated.'}</p><small>Updated by {item.changed_by_name}</small></div></li>)}</ol>}</section>
  </main>;
}
