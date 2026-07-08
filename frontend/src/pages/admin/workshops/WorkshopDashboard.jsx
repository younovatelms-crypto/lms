import React, { useMemo } from 'react';
import {
  WORKSHOPS_MOCK,
  WORKSHOP_REGISTRATIONS_MOCK,
  WORKSHOP_RECENT_ACTIVITIES_MOCK,
  formatShortDate,
} from './workshopMockData';

// Lightweight sparkline/line chart (no deps)
function MiniLineChart({ points = [], color = '#2f6f9b', height = 72 }) {
  const w = 240;
  const h = height;
  const safe = points.length ? points : [0, 0, 0, 0, 0, 0];
  const max = Math.max(...safe, 1);
  const min = Math.min(...safe, 0);
  const range = Math.max(1e-9, max - min);

  const step = w / (safe.length - 1 || 1);
  const coords = safe.map((v, i) => {
    const x = i * step;
    const y = h - ((v - min) / range) * (h - 10) - 5;
    return { x, y };
  });

  const d = coords
    .map((p, i) => {
      return `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
    })
    .join(' ');

  return (
    <svg width="100%" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ display: 'block' }}>
      <path d={d} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
      {coords.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={3.6} fill={color} opacity={0.95} />
      ))}
    </svg>
  );
}

function Donut({ value = 0, label = '', color = '#2f6f9b' }) {
  const pct = Math.max(0, Math.min(100, value));
  const r = 22;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <svg width={64} height={64} viewBox="0 0 64 64" style={{ flexShrink: 0 }}>
        <circle cx={32} cy={32} r={r} stroke="#e5eef8" strokeWidth="8" fill="none" />
        <circle
          cx={32}
          cy={32}
          r={r}
          stroke={color}
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          transform="rotate(-90 32 32)"
        />
      </svg>
      <div>
        <div style={{ fontWeight: 900, fontSize: 18, color: '#0F172A', lineHeight: 1 }}>{pct}%</div>
        <div style={{ fontSize: 12.5, fontWeight: 700, color: '#657691', marginTop: 4 }}>{label}</div>
      </div>
    </div>
  );
}

function Card({ title, value, subtitle, accent = '#2f6f9b' }) {
  return (
    <div style={card}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
        <div>
          <div style={{ ...cardTitle }}>{title}</div>
          <div style={{ ...cardValue, color: '#0F172A' }}>{value}</div>
          {subtitle && <div style={cardSubtitle}>{subtitle}</div>}
        </div>
        <div style={{ ...accentDot(accent) }} />
      </div>
    </div>
  );
}

function ActivityRow({ who, message, time }) {
  return (
    <div style={{ padding: '12px 16px', borderBottom: '1px solid #eef3f8' }}>
      <div style={{ fontSize: 13.5, fontWeight: 800, color: '#172033' }}>
        {who}
        <span style={{ color: '#657691', fontWeight: 700 }}> · {message}</span>
      </div>
      <div style={{ marginTop: 4, fontSize: 12, color: '#94A3B8', fontWeight: 600 }}>{formatShortDate(time)}</div>
    </div>
  );
}

export default function WorkshopDashboard() {
  const workshops = WORKSHOPS_MOCK;
  const registrations = WORKSHOP_REGISTRATIONS_MOCK;

  const stats = useMemo(() => {
    const totalWorkshops = workshops.length;
    const upcoming = workshops.filter((w) => String(w.status).toLowerCase().includes('upcoming')).length;
    const completed = workshops.filter((w) => String(w.status).toLowerCase().includes('completed')).length;
    const today = workshops.filter((w) => {
      const dt = new Date(w.date);
      const now = new Date();
      return dt.toDateString() === now.toDateString();
    }).length;

    const totalRegs = registrations.length;

    const attendanceAvg = (() => {
      const eligibleRows = registrations.filter((r) => r.attendancePct > 0);
      if (!eligibleRows.length) return 0;
      const sum = eligibleRows.reduce((a, r) => a + (r.attendancePct || 0), 0);
      return Math.round(sum / eligibleRows.length);
    })();

    // Certificates / qualified leads (mock)
    const certificates = registrations.filter((r) => r.certificateEligible).length;
    const qualifiedLeads = registrations.filter((r) => r.status === 'Registered' || r.status === 'Enrolled').length;

    // Trend points
    const regTrend = [5, 8, 10, 18, 24, 30];
    const attTrend = [45, 52, 60, 65, 70, 74];

    return {
      totalWorkshops,
      upcoming,
      completed,
      today,
      totalRegs,
      attendanceAvg,
      certificates,
      qualifiedLeads,
      regTrend,
      attTrend,
    };
  }, [workshops, registrations]);

  return (
    <div style={page}>
      <div style={hero}>
        <div style={heroHead}>
          <div>
            <div style={heroKicker}>Workshop Management</div>
            <h1 style={heroTitle}>Admin overview for Live Workshops & Events</h1>
            <div style={heroSub}>Mock analytics for Phase 1 • Integrate APIs later without changing UI.</div>
          </div>
        </div>

        <div style={statsGrid}>
          <Card title="Total Workshops" value={stats.totalWorkshops} subtitle="All programs + live events" accent="#6366F1" />
          <Card title="Upcoming Workshops" value={stats.upcoming} subtitle="Scheduled sessions" accent="#0EA5E9" />
          <Card title="Today's Workshops" value={stats.today} subtitle="Happening today" accent="#10B981" />
          <Card title="Completed Workshops" value={stats.completed} subtitle="Finished sessions" accent="#F59E0B" />
          <Card title="Total Registrations" value={stats.totalRegs} subtitle="Leads + enrolled students" accent="#3B82F6" />

          <div style={{ ...card, padding: 18 }}>
            <Donut value={stats.attendanceAvg} label="Attendance % (avg)" color="#2f6f9b" />
          </div>

          <Card title="Certificates" value={stats.certificates} subtitle="Eligible students" accent="#16a05f" />
          <Card title="Qualified Leads" value={stats.qualifiedLeads} subtitle="Post-workshop interest" accent="#b06f00" />
        </div>
      </div>

      <div style={chartsGrid}>
        <div style={panel}>
          <div style={panelHead}>
            <h3 style={panelTitle}>Registration Trend</h3>
            <span style={pill}>Last 6 months</span>
          </div>
          <div style={{ padding: 16 }}>
            <MiniLineChart points={stats.regTrend} color="#2f6f9b" />
          </div>
        </div>

        <div style={panel}>
          <div style={panelHead}>
            <h3 style={panelTitle}>Attendance Trend</h3>
            <span style={pill}>Average monthly</span>
          </div>
          <div style={{ padding: 16 }}>
            <MiniLineChart points={stats.attTrend} color="#10B981" />
          </div>
        </div>

        <div style={panel}>
          <div style={panelHead}>
            <h3 style={panelTitle}>Monthly Workshop Trend</h3>
            <span style={pill}>Upcoming → Completed</span>
          </div>
          <div style={{ padding: 16 }}>
            <MiniLineChart points={[1, 2, 2, 3, 4, 4]} color="#6366F1" />
          </div>
        </div>

        <div style={panel}>
          <div style={panelHead}>
            <h3 style={panelTitle}>Lead Conversion</h3>
            <span style={pill}>Mock funnel</span>
          </div>
          <div style={{ padding: 16 }}>
            <MiniLineChart points={[4, 6, 7, 10, 14, 18]} color="#F59E0B" />
          </div>
        </div>
      </div>

      <div style={recentPanel}>
        <div style={panelHead}>
          <h3 style={panelTitle}>Recent Activities</h3>
          <span style={pill}>Activity feed (mock)</span>
        </div>
        <div style={{ overflow: 'hidden' }}>
          {WORKSHOP_RECENT_ACTIVITIES_MOCK.map((a, i) => (
            <ActivityRow key={i} who={a.who} message={a.message} time={a.time} />
          ))}
        </div>
      </div>
    </div>
  );
}

const page = { padding: '28px 24px', fontFamily: 'Public Sans, system-ui, sans-serif', background: '#f1f5f9', minHeight: '100vh' };
const hero = {
  background: 'linear-gradient(135deg,#1E3A5F 0%, #1a2f52 55%, #231a4a 100%)',
  borderRadius: 18,
  padding: 22,
  border: '1px solid rgba(255,255,255,0.06)',
  marginBottom: 18,
  position: 'relative',
  overflow: 'hidden',
};
const heroHead = { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 18, flexWrap: 'wrap' };
const heroKicker = { fontSize: 10, fontWeight: 800, letterSpacing: '2px', textTransform: 'uppercase', color: 'rgba(255,255,255,0.45)' };
const heroTitle = { margin: '8px 0 0', fontSize: 22, fontWeight: 900, color: '#F8FAFC', lineHeight: 1.2 };
const heroSub = { marginTop: 8, color: 'rgba(255,255,255,0.55)', fontSize: 13, fontWeight: 600, maxWidth: 520 };

const statsGrid = { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginTop: 16 };
const chartsGrid = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 };
const recentPanel = { background: '#fff', border: '1px solid #E2E8F0', borderRadius: 16, boxShadow: '0 1px 3px rgba(15,23,42,.05), 0 4px 16px rgba(30,58,95,.06)' };

const panel = {
  background: '#fff',
  border: '1px solid #E2E8F0',
  borderRadius: 16,
  boxShadow: '0 1px 3px rgba(15,23,42,.05), 0 4px 16px rgba(30,58,95,.06)',
  overflow: 'hidden',
};
const panelHead = { padding: '18px 20px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' };
const panelTitle = { margin: 0, fontSize: 14, fontWeight: 900, color: '#0F172A' };
const pill = { fontSize: 11, color: '#94A3B8', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 20, padding: '3px 10px', fontWeight: 700 };

const card = {
  background: '#ffffff',
  border: '1px solid #E2E8F0',
  borderRadius: 16,
  padding: 18,
  boxShadow: '0 1px 3px rgba(15,23,42,.05), 0 4px 16px rgba(30,58,95,.06)',
};
const cardTitle = { fontSize: 11, fontWeight: 800, letterSpacing: '0.9px', textTransform: 'uppercase', color: '#94A3B8' };
const cardValue = { fontSize: 26, fontWeight: 900, lineHeight: 1, marginTop: 6, letterSpacing: '-0.6px' };
const cardSubtitle = { fontSize: 12.5, color: '#64748B', fontWeight: 700, marginTop: 8, lineHeight: 1.3 };
const accentDot = (accent) => ({ width: 12, height: 12, borderRadius: 4, background: `${accent}22`, border: `1px solid ${accent}66` });

// Responsive tweaks
// eslint-disable-next-line no-unused-vars
const _ = 0;

