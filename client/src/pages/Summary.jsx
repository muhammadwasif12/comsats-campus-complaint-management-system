import React, { useEffect, useState } from 'react';
import { api } from '../api.js';

function Bars({ title, items, color = 'green' }) {
  const max = Math.max(1, ...items.map((item) => item.count));
  return <section className="panel bar-panel"><h2>{title}</h2>{items.map((item) => <div className="bar-row" key={item.name}><div><span>{item.name}</span><strong>{item.count}</strong></div><div className="bar-track"><span className={`bar-fill ${color}`} style={{ width: `${(item.count / max) * 100}%` }} /></div></div>)}</section>;
}

export default function Summary() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api('/admin/summary').then(setSummary).catch((err) => setError(err.message)); }, []);
  if (error) return <main className="page"><div className="notice error">{error}</div></main>;
  if (!summary) return <div className="loading">Preparing complaint summary…</div>;
  return <main className="page summary-page"><div className="page-heading no-print"><div><p className="eyebrow">ADMINISTRATION · REPORT</p><h1>Complaint summary</h1><p className="muted">A snapshot of facilities reported by the campus community.</p></div><button className="button secondary" onClick={() => window.print()}>Print summary</button></div>
    <div className="print-heading">
      <img src="/assets/comsats-logo.png" alt="COMSATS University Islamabad seal" />
      <div className="print-heading-copy">
        <p>COMSATS UNIVERSITY ISLAMABAD · SAHIWAL CAMPUS</p>
        <h1>Campus Complaint Summary</h1>
        <span>Facilities management report</span>
      </div>
      <div className="print-report-date"><span>REPORT DATE</span><strong>{new Date().toLocaleDateString()}</strong></div>
    </div>
    <section className="summary-highlight"><div><span>Total complaints</span><strong>{summary.total}</strong></div><div><span>Resolution rate</span><strong>{summary.resolutionRate}%</strong></div><small>Generated {new Date().toLocaleDateString()}</small></section>
    <div className="summary-grid"><Bars title="By status" items={summary.byStatus} /><Bars title="By category" items={summary.byCategory} color="blue" /><Bars title="By priority" items={summary.byPriority} color="gold" /></div>
  </main>;
}
