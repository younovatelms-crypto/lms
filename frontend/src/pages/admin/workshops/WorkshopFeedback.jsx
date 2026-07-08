import React, { useState, useMemo } from 'react';
import { WORKSHOPS_MOCK, WORKSHOP_REGISTRATIONS_MOCK, formatDateTime } from './workshopMockData';

const S = {
  page:    { padding: '20px 28px', fontFamily: 'Public Sans, system-ui, sans-serif', background: '#F1F5F9', minHeight: '100vh' },
  card:    { background: '#fff', border: '1px solid #E2E8F0', borderRadius: 16, boxShadow: '0 1px 3px rgba(15,23,42,.05),0 4px 16px rgba(30,58,95,.06)' },
  input:   { width: '100%', boxSizing: 'border-box', padding: '9px 12px', borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 13, fontFamily: 'inherit', color: '#0F172A', background: '#fff', outline: 'none' },
  panelHd: { padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9' },
  th:      { padding: '10px 14px', fontSize: 11, fontWeight: 700, letterSpacing: '.7px', textTransform: 'uppercase', color: '#94A3B8', background: '#F8FAFC', textAlign: 'left', whiteSpace: 'nowrap' },
  td:      { padding: '11px 14px', fontSize: 13, color: '#334155', borderBottom: '1px solid #F1F5F9' },
  pill:    { fontSize: 11, color: '#94A3B8', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 20, padding: '3px 10px', fontWeight: 600 },
  btnGhost:{ background: '#fff', color: '#475569', border: '1px solid #E2E8F0', padding: '9px 14px', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 6 },
};

// Mock feedback data
const FEEDBACK_MOCK = [
  { id: 'f-1', studentName: 'Arun Kumar',  workshopId: 'w-1', rating: 5, trainerRating: 5, comment: 'Excellent session! Very practical and well-structured.', date: new Date(Date.now() - 86400000 * 2).toISOString() },
  { id: 'f-2', studentName: 'Divya S',     workshopId: 'w-1', rating: 4, trainerRating: 4, comment: 'Good content. Would love more hands-on exercises.', date: new Date(Date.now() - 86400000 * 3).toISOString() },
  { id: 'f-3', studentName: 'Karthik R',   workshopId: 'w-2', rating: 5, trainerRating: 5, comment: 'Best workshop I have attended. Highly recommend!', date: new Date(Date.now() - 86400000 * 1).toISOString() },
  { id: 'f-4', studentName: 'Priya M',     workshopId: 'w-3', rating: 3, trainerRating: 4, comment: 'Average. Expected more depth on prompt engineering.', date: new Date(Date.now() - 86400000 * 4).toISOString() },
  { id: 'f-5', studentName: 'Rahul V',     workshopId: 'w-4', rating: 4, trainerRating: 5, comment: 'Great trainer! Content was relevant and up to date.', date: new Date(Date.now() - 86400000 * 1).toISOString() },
];

const RATING_DIST = [
  { star: 5, count: 18 },
  { star: 4, count: 12 },
  { star: 3, count: 5 },
  { star: 2, count: 2 },
  { star: 1, count: 1 },
];

const TREND_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
const TREND_VALS   = [3.8, 4.0, 4.1, 4.2, 4.3, 4.3];

function Stars({ rating, size = 14 }) {
  return (
    <div style={{ display: 'flex', gap: 2 }}>
      {[1,2,3,4,5].map(s => (
        <i key={s} className={`ti ti-star${s <= rating ? '-filled' : ''}`} style={{ fontSize: size, color: '#F59E0B' }} />
      ))}
    </div>
  );
}

function KPICard({ title, value, icon, accent, sub }) {
  return (
    <div style={{ ...S.card, padding: 18 }}>
      <div style={{ width: 36, height: 36, borderRadius: 10, background: `${accent}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
        <i className={`ti ti-${icon}`} style={{ fontSize: 18, color: accent }} />
      </div>
      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.8px', textTransform: 'uppercase', color: '#94A3B8' }}>{title}</div>
      <div style={{ fontSize: 28, fontWeight: 800, color: '#0F172A', lineHeight: 1, marginTop: 6 }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: '#64748B', marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

// Inline bar chart for rating distribution
function RatingDistChart({ data }) {
  const max = Math.max(...data.map(d => d.count), 1);
  const total = data.reduce((a, d) => a + d.count, 0);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {data.map(({ star, count }) => (
        <div key={star} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 3, width: 60, flexShrink: 0 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>{star}</span>
            <i className="ti ti-star-filled" style={{ fontSize: 11, color: '#F59E0B' }} />
          </div>
          <div style={{ flex: 1, height: 10, background: '#F1F5F9', borderRadius: 5, overflow: 'hidden' }}>
            <div style={{ width: `${(count / max) * 100}%`, height: '100%', background: '#F59E0B', borderRadius: 5, transition: 'width 0.4s ease' }} />
          </div>
          <span style={{ fontSize: 12, fontWeight: 700, color: '#94A3B8', width: 28, textAlign: 'right' }}>{count}</span>
          <span style={{ fontSize: 11, color: '#CBD5E1', width: 32, textAlign: 'right' }}>{Math.round((count / total) * 100)}%</span>
        </div>
      ))}
    </div>
  );
}

// Trend line chart (SVG)
function TrendChart({ months, values, color = '#F59E0B' }) {
  const w = 300, h = 80;
  const max = Math.max(...values, 5);
  const min = Math.min(...values, 0);
  const range = max - min || 1;
  const step = w / (values.length - 1 || 1);
  const coords = values.map((v, i) => ({ x: i * step, y: h - ((v - min) / range) * (h - 16) - 8 }));
  const d = coords.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  return (
    <div>
      <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ display: 'block' }}>
        <path d={d} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {coords.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={4} fill={color} />)}
      </svg>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
        {months.map(m => <span key={m} style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600 }}>{m}</span>)}
      </div>
    </div>
  );
}

export default function WorkshopFeedback() {
  const [search,    setSearch]    = useState('');
  const [fWorkshop, setFWorkshop] = useState('all');
  const [fRating,   setFRating]   = useState('all');

  const avgRating     = (FEEDBACK_MOCK.reduce((a, f) => a + f.rating, 0) / FEEDBACK_MOCK.length).toFixed(1);
  const avgTrainer    = (FEEDBACK_MOCK.reduce((a, f) => a + f.trainerRating, 0) / FEEDBACK_MOCK.length).toFixed(1);
  const totalResp     = FEEDBACK_MOCK.length;
  const totalReg      = WORKSHOP_REGISTRATIONS_MOCK.length;
  const pendingFeedback = totalReg - totalResp;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FEEDBACK_MOCK.filter(f =>
      (!q || f.studentName.toLowerCase().includes(q) || f.comment.toLowerCase().includes(q)) &&
      (fWorkshop === 'all' || f.workshopId === fWorkshop) &&
      (fRating   === 'all' || f.rating === Number(fRating))
    );
  }, [search, fWorkshop, fRating]);

  return (
    <div style={S.page}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#0F172A' }}>Feedback</h2>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748B' }}>Collect and analyse participant feedback across workshops.</p>
        </div>
        <button style={S.btnGhost}>
          <i className="ti ti-download" style={{ fontSize: 13 }} /> Export
        </button>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 20 }}>
        <KPICard title="Average Rating"  value={avgRating}       icon="star"         accent="#F59E0B" sub="Out of 5.0" />
        <KPICard title="Responses"       value={totalResp}       icon="message"      accent="#3B82F6" sub="Total submitted" />
        <KPICard title="Pending Feedback"value={pendingFeedback} icon="clock"        accent="#F97316" sub="Not yet submitted" />
        <KPICard title="Trainer Rating"  value={avgTrainer}      icon="chalkboard"   accent="#8B5CF6" sub="Average trainer score" />
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>

        {/* Rating Distribution */}
        <div style={S.card}>
          <div style={S.panelHd}>
            <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>Rating Distribution</span>
            <span style={S.pill}>{totalResp} responses</span>
          </div>
          <div style={{ padding: '16px 20px', display: 'flex', gap: 24, alignItems: 'center' }}>
            <div style={{ textAlign: 'center', flexShrink: 0 }}>
              <div style={{ fontSize: 48, fontWeight: 800, color: '#0F172A', lineHeight: 1 }}>{avgRating}</div>
              <Stars rating={Math.round(Number(avgRating))} size={16} />
              <div style={{ fontSize: 12, color: '#64748B', marginTop: 4 }}>{totalResp} reviews</div>
            </div>
            <div style={{ flex: 1 }}>
              <RatingDistChart data={RATING_DIST} />
            </div>
          </div>
        </div>

        {/* Feedback Trend */}
        <div style={S.card}>
          <div style={S.panelHd}>
            <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>Feedback Trend</span>
            <span style={S.pill}>Avg rating / month</span>
          </div>
          <div style={{ padding: '16px 20px' }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#0F172A', marginBottom: 12 }}>
              {TREND_VALS[TREND_VALS.length - 1]} <span style={{ fontSize: 13, color: '#10B981', fontWeight: 700 }}>▲ +0.5</span>
            </div>
            <TrendChart months={TREND_MONTHS} values={TREND_VALS} color="#F59E0B" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 10, marginBottom: 14 }}>
        <div style={{ position: 'relative' }}>
          <i className="ti ti-search" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8', fontSize: 14 }} />
          <input style={{ ...S.input, paddingLeft: 32 }} value={search} onChange={e => setSearch(e.target.value)} placeholder="Search student or comment…" />
        </div>
        <select style={S.input} value={fWorkshop} onChange={e => setFWorkshop(e.target.value)}>
          <option value="all">Workshop: All</option>
          {WORKSHOPS_MOCK.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
        </select>
        <select style={S.input} value={fRating} onChange={e => setFRating(e.target.value)}>
          <option value="all">Rating: All</option>
          {[5,4,3,2,1].map(r => <option key={r} value={r}>{r} Stars</option>)}
        </select>
      </div>

      {/* Comments Table */}
      <div style={{ ...S.card, overflow: 'hidden' }}>
        <div style={S.panelHd}>
          <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>Comments</span>
          <span style={S.pill}>{filtered.length} entries</span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>{['Student','Workshop','Rating','Trainer Rating','Comment','Date'].map(h => <th key={h} style={S.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6} style={{ ...S.td, textAlign: 'center', padding: 40, color: '#94A3B8' }}>No feedback found.</td></tr>
              ) : filtered.map((f, i) => (
                <tr key={f.id} style={{ background: i % 2 ? '#FAFAFA' : '#fff' }}>
                  <td style={S.td}><span style={{ fontWeight: 700, color: '#0F172A' }}>{f.studentName}</span></td>
                  <td style={S.td}>{WORKSHOPS_MOCK.find(w => w.id === f.workshopId)?.name || '—'}</td>
                  <td style={S.td}><Stars rating={f.rating} /></td>
                  <td style={S.td}><Stars rating={f.trainerRating} /></td>
                  <td style={{ ...S.td, maxWidth: 300 }}>
                    <span style={{ color: '#475569', fontStyle: 'italic' }}>"{f.comment}"</span>
                  </td>
                  <td style={S.td}>{formatDateTime(f.date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
