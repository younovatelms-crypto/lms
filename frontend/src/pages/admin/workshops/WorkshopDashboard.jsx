import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  WORKSHOPS_MOCK,
  WORKSHOP_REGISTRATIONS_MOCK,
  WORKSHOP_RECENT_ACTIVITIES_MOCK,
  formatDateTime,
  formatShortDate,
  normalizeWorkshopStatus,
} from './workshopMockData';

// ── Shared primitives ────────────────────────────────────────────────────────
const S = {
  page:    { padding: '20px 28px', fontFamily: 'Public Sans, system-ui, sans-serif', background: '#F1F5F9', minHeight: '100vh' },
  card:    { background: '#fff', border: '1px solid #E2E8F0', borderRadius: 16, boxShadow: '0 1px 3px rgba(15,23,42,.05),0 4px 16px rgba(30,58,95,.06)' },
  label:   { fontSize: 11, fontWeight: 700, letterSpacing: '0.8px', textTransform: 'uppercase', color: '#94A3B8' },
  val:     { fontSize: 28, fontWeight: 800, color: '#0F172A', lineHeight: 1, letterSpacing: '-0.5px' },
  sub:     { fontSize: 12, color: '#64748B', fontWeight: 500, marginTop: 6 },
  pill:    { fontSize: 11, color: '#94A3B8', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 20, padding: '3px 10px', fontWeight: 600 },
  panelHd: { padding: '18px 20px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9' },
  th:      { padding: '10px 14px', fontSize: 11, fontWeight: 700, letterSpacing: '.7px', textTransform: 'uppercase', color: '#94A3B8', background: '#F8FAFC', textAlign: 'left', whiteSpace: 'nowrap' },
  td:      { padding: '11px 14px', fontSize: 13, color: '#334155', borderBottom: '1px solid #F1F5F9' },
};

function KPICard({ title, value, sub, icon, accent }) {
  return (
    <div style={{ ...S.card, padding: 18 }}>
      <div style={{ width: 36, height: 36, borderRadius: 10, background: `${accent}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
        <i className={`ti ti-${icon}`} style={{ fontSize: 18, color: accent }} />
      </div>
      <div style={S.label}>{title}</div>
      <div style={{ ...S.val, marginTop: 6 }}>{value}</div>
      {sub && <div style={S.sub}>{sub}</div>}
    </div>
  );
}

function StatusBadge({ status }) {
  const n = normalizeWorkshopStatus(status);
  const cfg = { completed: ['#D1FAE5','#065F46'], upcoming: ['#DBEAFE','#1E40AF'], draft: ['#F1F5F9','#475569'], cancelled: ['#FEE2E2','#991B1B'] };
  const [bg, fg] = cfg[n] || cfg.draft;
  return (
    <span style={{ background: bg, color: fg, padding: '3px 10px', borderRadius: 999, fontSize: 11, fontWeight: 700, textTransform: 'capitalize', whiteSpace: 'nowrap' }}>
      {n}
    </span>
  );
}

// Tiny SVG sparkline
function Sparkline({ points, color }) {
  const w = 120, h = 36;
  const max = Math.max(...points, 1);
  const step = w / (points.length - 1 || 1);
  const coords = points.map((v, i) => ({ x: i * step, y: h - (v / max) * (h - 6) - 3 }));
  const d = coords.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: 'block' }}>
      <path d={d} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Bar chart for rating distribution
function RatingBars({ data }) {
  const max = Math.max(...data.map(d => d.count), 1);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {data.map(({ star, count }) => (
        <div key={star} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: '#64748B', width: 14 }}>{star}</span>
          <i className="ti ti-star-filled" style={{ fontSize: 11, color: '#F59E0B' }} />
          <div style={{ flex: 1, height: 8, background: '#F1F5F9', borderRadius: 4, overflow: 'hidden' }}>
            <div style={{ width: `${(count / max) * 100}%`, height: '100%', background: '#F59E0B', borderRadius: 4 }} />
          </div>
          <span style={{ fontSize: 12, fontWeight: 700, color: '#94A3B8', width: 20, textAlign: 'right' }}>{count}</span>
        </div>
      ))}
    </div>
  );
}

export default function WorkshopDashboard() {
  const navigate = useNavigate();

  // ── Derived stats ──────────────────────────────────────────────────────────
  const total      = WORKSHOPS_MOCK.length;
  const upcoming   = WORKSHOPS_MOCK.filter(w => normalizeWorkshopStatus(w.status) === 'upcoming').length;
  const completed  = WORKSHOPS_MOCK.filter(w => normalizeWorkshopStatus(w.status) === 'completed').length;
  const todayWS    = WORKSHOPS_MOCK.filter(w => new Date(w.date).toDateString() === new Date().toDateString()).length;
  const totalRegs  = WORKSHOP_REGISTRATIONS_MOCK.length;
  const certs      = WORKSHOP_REGISTRATIONS_MOCK.filter(r => r.certificateEligible).length;
  const attRows    = WORKSHOP_REGISTRATIONS_MOCK.filter(r => r.attendancePct > 0);
  const attAvg     = attRows.length ? Math.round(attRows.reduce((a, r) => a + r.attendancePct, 0) / attRows.length) : 0;
  const revenue    = WORKSHOPS_MOCK.filter(w => w.billing === 'Paid').reduce((a, w) => a + (w.fee || 499) * (w.registeredStudents || 0), 0);
  const avgRating  = 4.3;

  const upcomingList = WORKSHOPS_MOCK.filter(w => normalizeWorkshopStatus(w.status) === 'upcoming').slice(0, 4);
  const todaySessions = WORKSHOPS_MOCK.filter(w => new Date(w.date).toDateString() === new Date().toDateString());
  const latestRegs = WORKSHOP_REGISTRATIONS_MOCK.slice(0, 5);

  const regTrend  = [5, 8, 12, 18, 24, 30];
  const attTrend  = [45, 52, 60, 65, 70, 74];
  const revTrend  = [0, 2000, 4500, 8000, 12000, 18000];

  const ratingDist = [
    { star: 5, count: 18 },
    { star: 4, count: 12 },
    { star: 3, count: 5 },
    { star: 2, count: 2 },
    { star: 1, count: 1 },
  ];

  const kpis = [
    { title: 'Total Workshops',    value: total,              sub: 'All time',              icon: 'writing',         accent: '#6366F1' },
    { title: 'Upcoming',           value: upcoming,           sub: 'Scheduled',             icon: 'calendar-event',  accent: '#0EA5E9' },
    { title: "Today's Workshops",  value: todayWS,            sub: 'Happening today',       icon: 'clock',           accent: '#10B981' },
    { title: 'Completed',          value: completed,          sub: 'Finished sessions',     icon: 'circle-check',    accent: '#22C55E' },
    { title: 'Registrations',      value: totalRegs,          sub: 'Total enrolled',        icon: 'clipboard-list',  accent: '#3B82F6' },
    { title: 'Attendance %',       value: `${attAvg}%`,       sub: 'Average across all',    icon: 'users',           accent: '#F59E0B' },
    { title: 'Certificates',       value: certs,              sub: 'Issued to date',        icon: 'certificate',     accent: '#8B5CF6' },
    { title: 'Avg Rating',         value: avgRating,          sub: 'Out of 5.0',            icon: 'star',            accent: '#F97316' },
    { title: 'Revenue',            value: `₹${(revenue/1000).toFixed(0)}K`, sub: 'Paid workshops', icon: 'currency-rupee', accent: '#14B8A6' },
  ];

  return (
    <div style={S.page}>

      {/* ── Hero Banner ── */}
      <div style={{
        background: 'linear-gradient(135deg,#1E3A5F 0%,#1a2f52 55%,#231a4a 100%)',
        borderRadius: 20, padding: '24px 28px', marginBottom: 20,
        border: '1px solid rgba(255,255,255,0.06)', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: -60, right: -60, width: 220, height: 220, background: 'rgba(99,102,241,0.1)', borderRadius: '50%', pointerEvents: 'none' }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '2px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', margin: '0 0 8px' }}>
            Workshop Management · {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </p>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#F8FAFC', margin: '0 0 6px', lineHeight: 1.2 }}>
            Workshop Overview
          </h1>
          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', margin: '0 0 20px', maxWidth: 460 }}>
            {total} workshops · {upcoming} upcoming · {totalRegs} registrations · {attAvg}% avg attendance
          </p>
          {/* Quick Actions */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {[
              { label: 'Create Workshop',   icon: 'plus',          action: () => navigate('/admin/workshops/management') },
              { label: 'Start Live Session',icon: 'video',         action: () => navigate('/admin/workshops/live-sessions') },
              { label: 'Export Report',     icon: 'file-analytics',action: () => navigate('/admin/workshops/reports') },
            ].map(btn => (
              <button key={btn.label} onClick={btn.action} style={{
                display: 'flex', alignItems: 'center', gap: 6,
                background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.2)',
                color: '#fff', padding: '8px 14px', borderRadius: 10, fontSize: 13, fontWeight: 700,
                cursor: 'pointer', fontFamily: 'inherit',
              }}>
                <i className={`ti ti-${btn.icon}`} style={{ fontSize: 14 }} />
                {btn.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── KPI Grid ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 20 }}>
        {kpis.map(k => <KPICard key={k.title} {...k} />)}
      </div>

      {/* ── Row 1: Upcoming + Today's Sessions ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 16, marginBottom: 16 }}>

        {/* Upcoming Workshop List */}
        <div style={S.card}>
          <div style={S.panelHd}>
            <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>Upcoming Workshops</span>
            <button onClick={() => navigate('/admin/workshops/management')} style={{ background: 'none', border: 'none', color: '#3B82F6', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>View all →</button>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {['Workshop', 'Date', 'Mode', 'Seats', 'Status'].map(h => <th key={h} style={S.th}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {upcomingList.length === 0 ? (
                  <tr><td colSpan={5} style={{ ...S.td, textAlign: 'center', color: '#94A3B8' }}>No upcoming workshops</td></tr>
                ) : upcomingList.map(w => (
                  <tr key={w.id} style={{ cursor: 'pointer' }} onClick={() => navigate('/admin/workshops/management')}>
                    <td style={S.td}><span style={{ fontWeight: 700, color: '#0F172A' }}>{w.name}</span></td>
                    <td style={S.td}>{formatShortDate(w.date)}</td>
                    <td style={S.td}>{w.mode}</td>
                    <td style={S.td}>{w.registeredStudents}/{w.seats}</td>
                    <td style={S.td}><StatusBadge status={w.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Today's Live Sessions */}
        <div style={S.card}>
          <div style={S.panelHd}>
            <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>Today's Live Sessions</span>
            <span style={S.pill}>{new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
          </div>
          <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {todaySessions.length === 0 ? (
              <div style={{ padding: '24px 0', textAlign: 'center', color: '#94A3B8', fontSize: 13 }}>No sessions today</div>
            ) : todaySessions.map(w => (
              <div key={w.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', background: '#F8FAFC', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>{w.name}</div>
                  <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>{w.time} · {w.trainer}</div>
                </div>
                <button onClick={() => navigate('/admin/workshops/live-sessions')} style={{ background: '#1E3A5F', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
                  Join
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Row 2: Trend Charts ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 16 }}>
        {[
          { title: 'Registration Trend', sub: 'Last 6 months', points: regTrend, color: '#3B82F6' },
          { title: 'Attendance Trend',   sub: 'Avg monthly %', points: attTrend, color: '#10B981' },
          { title: 'Revenue Trend',      sub: '₹ last 6 months', points: revTrend, color: '#8B5CF6' },
        ].map(chart => (
          <div key={chart.title} style={S.card}>
            <div style={S.panelHd}>
              <span style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>{chart.title}</span>
              <span style={S.pill}>{chart.sub}</span>
            </div>
            <div style={{ padding: '12px 16px 16px' }}>
              <div style={{ fontSize: 22, fontWeight: 800, color: '#0F172A', marginBottom: 8 }}>
                {chart.points[chart.points.length - 1]}{chart.title.includes('Attendance') ? '%' : chart.title.includes('Revenue') ? '' : ''}
              </div>
              <Sparkline points={chart.points} color={chart.color} />
            </div>
          </div>
        ))}
      </div>

      {/* ── Row 3: Latest Registrations + Feedback Summary + Activity ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr 1fr', gap: 16, marginBottom: 16 }}>

        {/* Latest Registrations */}
        <div style={S.card}>
          <div style={S.panelHd}>
            <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>Latest Registrations</span>
            <button onClick={() => navigate('/admin/registrations')} style={{ background: 'none', border: 'none', color: '#3B82F6', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>LMS Registrations →</button>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>{['Student', 'Workshop', 'Status', 'Attendance'].map(h => <th key={h} style={S.th}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {latestRegs.map(r => (
                  <tr key={r.id}>
                    <td style={S.td}><span style={{ fontWeight: 700 }}>{r.fullName}</span><br /><span style={{ fontSize: 11, color: '#94A3B8' }}>{r.college}</span></td>
                    <td style={S.td}>{WORKSHOPS_MOCK.find(w => w.id === r.workshopId)?.name || '—'}</td>
                    <td style={S.td}><span style={{ background: r.status === 'Enrolled' ? '#D1FAE5' : '#DBEAFE', color: r.status === 'Enrolled' ? '#065F46' : '#1E40AF', padding: '2px 8px', borderRadius: 999, fontSize: 11, fontWeight: 700 }}>{r.status}</span></td>
                    <td style={S.td}>{r.attendancePct > 0 ? `${r.attendancePct}%` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Feedback Summary */}
        <div style={S.card}>
          <div style={S.panelHd}>
            <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>Feedback Summary</span>
            <button onClick={() => navigate('/admin/workshops/feedback')} style={{ background: 'none', border: 'none', color: '#3B82F6', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>View →</button>
          </div>
          <div style={{ padding: '14px 16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <span style={{ fontSize: 36, fontWeight: 800, color: '#0F172A' }}>{avgRating}</span>
              <div>
                <div style={{ display: 'flex', gap: 2 }}>
                  {[1,2,3,4,5].map(s => <i key={s} className={`ti ti-star${s <= Math.round(avgRating) ? '-filled' : ''}`} style={{ fontSize: 14, color: '#F59E0B' }} />)}
                </div>
                <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>38 responses</div>
              </div>
            </div>
            <RatingBars data={ratingDist} />
          </div>
        </div>

        {/* Certificate Stats */}
        <div style={S.card}>
          <div style={S.panelHd}>
            <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>Certificate Stats</span>
            <button onClick={() => navigate('/admin/workshops/certificates')} style={{ background: 'none', border: 'none', color: '#3B82F6', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>View →</button>
          </div>
          <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { label: 'Issued',    value: certs,              color: '#10B981', icon: 'certificate' },
              { label: 'Pending',   value: totalRegs - certs,  color: '#F59E0B', icon: 'clock' },
              { label: 'Downloaded',value: Math.floor(certs * 0.7), color: '#3B82F6', icon: 'download' },
            ].map(item => (
              <div key={item.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', background: '#F8FAFC', borderRadius: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 30, height: 30, borderRadius: 8, background: `${item.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <i className={`ti ti-${item.icon}`} style={{ fontSize: 14, color: item.color }} />
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#334155' }}>{item.label}</span>
                </div>
                <span style={{ fontSize: 18, fontWeight: 800, color: '#0F172A' }}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Recent Activity Timeline ── */}
      <div style={S.card}>
        <div style={S.panelHd}>
          <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>Recent Activity</span>
          <span style={S.pill}>Last 7 days</span>
        </div>
        <div style={{ padding: '8px 0' }}>
          {WORKSHOP_RECENT_ACTIVITIES_MOCK.map((a, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '10px 20px', borderBottom: i < WORKSHOP_RECENT_ACTIVITIES_MOCK.length - 1 ? '1px solid #F8FAFC' : 'none' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#3B82F6', marginTop: 5, flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>{a.who}</span>
                <span style={{ fontSize: 13, color: '#64748B' }}> · {a.message}</span>
                <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>{formatDateTime(a.time)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
