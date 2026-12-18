import React, { useEffect, useState } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { api } from './api.js';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ComplaintForm from './pages/ComplaintForm.jsx';
import ComplaintList from './pages/ComplaintList.jsx';
import ComplaintDetail from './pages/ComplaintDetail.jsx';
import Summary from './pages/Summary.jsx';

function Protected({ user, role, children }) {
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Forbidden />;
  return children;
}

function Forbidden() {
  return <main className="narrow"><section className="panel"><p className="eyebrow">403 · FORBIDDEN</p><h1>That page is not available to your account.</h1><Link className="button" to="/">Return to dashboard</Link></section></main>;
}

function Dashboard({ user }) {
  const [complaints, setComplaints] = useState([]);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    const load = user.role === 'student' ? api('/complaints/mine').then((data) => {
      if (active) setComplaints(data.complaints);
    }) : api('/admin/summary').then((data) => {
      if (active) setSummary(data);
    });
    load.catch((err) => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [user.role]);

  const statusCounts = ['Pending', 'In Progress', 'Resolved', 'Rejected'].map((status) => ({
    status,
    count: complaints.filter((item) => item.status === status).length
  }));
  const counts = user.role === 'student' ? statusCounts : [
    { status: 'Total complaints', count: summary?.total ?? '—' },
    ...(summary?.byStatus || []).map((item) => ({ status: item.name, count: item.count }))
  ];
  return <main className="page">
    <div className="page-heading"><div><p className="eyebrow">{user.role === 'admin' ? 'ADMINISTRATION' : 'STUDENT PORTAL'}</p><h1>Welcome, {user.name.split(' ')[0]}</h1><p className="muted">{user.role === 'admin' ? 'Review campus maintenance requests and keep students informed.' : 'Report a facility issue and follow its progress.'}</p></div>
      {user.role === 'student' ? <Link className="button" to="/complaints/new">Submit a complaint</Link> : <Link className="button" to="/admin/complaints">View all complaints</Link>}
    </div>
    {error && <Notice kind="error">{error}</Notice>}
    <section className="stat-grid">{counts.map((item) => <article className="stat-card" key={item.status}><span>{item.status}</span><strong>{item.count}</strong></article>)}</section>
    {user.role === 'student' && <section className="panel"><div className="section-title"><h2>Recent complaints</h2><Link to="/complaints">View all</Link></div>{complaints.length === 0 ? <p className="muted">You have not submitted a complaint yet.</p> : <ComplaintRows complaints={complaints.slice(0, 4)} />}</section>}
    {user.role === 'admin' && <section className="panel"><div className="section-title"><h2>Management shortcuts</h2></div><div className="shortcut-grid"><Link className="shortcut" to="/admin/complaints">Open complaint register <span>Review and update reported issues →</span></Link><Link className="shortcut" to="/admin/summary">Open complaint summary <span>Counts, categories, and resolution rate →</span></Link></div></section>}
  </main>;
}

function ComplaintRows({ complaints }) {
  return <div className="table-wrap"><table><thead><tr><th>Complaint</th><th>Category</th><th>Priority</th><th>Status</th><th>Submitted</th></tr></thead><tbody>{complaints.map((item) => <tr key={item.id}><td><Link to={`${location.pathname.startsWith('/admin') ? '/admin' : ''}/complaints/${item.id}`}>{item.title}</Link><small>{item.location}</small></td><td>{item.category}</td><td><Priority value={item.priority} /></td><td><Status value={item.status} /></td><td>{formatDate(item.created_at)}</td></tr>)}</tbody></table></div>;
}

function Status({ value }) { return <span className={`badge status-${value.toLowerCase().replace(' ', '-')}`}>{value}</span>; }
function Priority({ value }) { return <span className={`priority priority-${value.toLowerCase()}`}>{value}</span>; }
function Notice({ kind = 'success', children }) { return <div className={`notice ${kind}`} role="status">{children}</div>; }
function formatDate(value) { return value ? new Date(`${value.replace(' ', 'T')}Z`).toLocaleDateString() : '—'; }

function AppFrame() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [authError, setAuthError] = useState('');
  const navigate = useNavigate();
  useEffect(() => {
    api('/auth/me')
      .then((data) => setUser(data.user))
      .catch((error) => { setUser(null); setAuthError(error.message); })
      .finally(() => setLoading(false));
  }, []);

  async function logout() {
    try {
      await api('/auth/logout', { method: 'POST' });
      setUser(null);
      setNotice('You have been logged out.');
      navigate('/login');
    } catch (error) { setNotice(error.message); }
  }

  if (loading) return <div className="loading">Loading campus portal…</div>;
  return <>
    <header className="topbar"><Link className="brand" to={user ? '/' : '/login'}><img className="brand-mark" src="/assets/comsats-logo.png" alt="COMSATS University Islamabad seal" /><span>COMSATS<span className="brand-sub">SAHIWAL CAMPUS · FACILITIES</span></span></Link>
      <nav>{user ? <>
        <Link to="/">Dashboard</Link>
        {user.role === 'student' ? <><Link to="/complaints">My complaints</Link><Link to="/complaints/new">New complaint</Link></> : <><Link to="/admin/complaints">All complaints</Link><Link to="/admin/summary">Summary</Link></>}
        <span className="nav-user">{user.name}</span><button className="link-button" onClick={logout}>Log out</button>
      </> : <><Link to="/login">Log in</Link><Link className="nav-register" to="/register">Create account</Link></>}</nav>
    </header>
    {notice && <div className="global-notice" onClick={() => setNotice('')}>{notice}</div>}
    {authError && <div className="global-notice error" role="alert">{authError}</div>}
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login onLogin={setUser} />} />
      <Route path="/register" element={user ? <Navigate to="/" replace /> : <Register onRegister={setUser} />} />
      <Route path="/" element={<Protected user={user}><Dashboard user={user} /></Protected>} />
      <Route path="/complaints/new" element={<Protected user={user} role="student"><ComplaintForm /></Protected>} />
      <Route path="/complaints" element={<Protected user={user} role="student"><ComplaintList role="student" /></Protected>} />
      <Route path="/complaints/:id" element={<Protected user={user} role="student"><ComplaintDetail role="student" /></Protected>} />
      <Route path="/admin/complaints" element={<Protected user={user} role="admin"><ComplaintList role="admin" /></Protected>} />
      <Route path="/admin/complaints/:id" element={<Protected user={user} role="admin"><ComplaintDetail role="admin" /></Protected>} />
      <Route path="/admin/summary" element={<Protected user={user} role="admin"><Summary /></Protected>} />
      <Route path="*" element={<main className="narrow"><section className="panel"><p className="eyebrow">404 · NOT FOUND</p><h1>We could not find that page.</h1><Link to="/">Return to dashboard</Link></section></main>} />
    </Routes>
    <footer>COMSATS University Islamabad · Sahiwal Campus <span>Campus Complaint and Maintenance System</span></footer>
  </>;
}

export default function App() {
  return <BrowserRouter><AppFrame /></BrowserRouter>;
}

export { Notice, Status, Priority, ComplaintRows, formatDate };
