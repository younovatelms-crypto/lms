import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { WORKSHOPS_MOCK, WORKSHOP_REGISTRATIONS_MOCK, normalizeWorkshopStatus, formatDateTime } from './workshopMockData';

const S = {
  page:    { padding: '20px 28px', fontFamily: 'Public Sans, system-ui, sans-serif', background: '#F1F5F9', minHeight: '100vh' },
  card:    { background: '#fff', border: '1px solid #E2E8F0', borderRadius: 16, boxShadow: '0 1px 3px rgba(15,23,42,.05),0 4px 16px rgba(30,58,95,.06)' },
  panelHd: { padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9' },
  th:      { padding: '10px 14px', fontSize: 11, fontWeight: 700, letterSpacing: '.7px', textTransform: 'uppercase', color: '#94A3B8', background: '#F8FAFC', textAlign: 'left', whiteSpace: 'nowrap' },
  td:      { padding: '11px 14px', fontSize: 13, color: '#334155', borderBottom: '1px solid #F1F5F9' },
  btnPri:  { background: '#1E3A5F', color: '#fff', border: 'none', padding: '9px 16px', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 6 },
  btnGhost:{ background: '#fff', color: '#475569', border: '1px solid #E2E8F0', padding: '9px 14px', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 6 },
  pill:    { fontSize: 11, color: '#94A3B8', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 20, padding: '3px 10px', fontWeight: 600 },
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

const REPORT_DATA = {
  registrations: [5, 8, 12, 18, 24, 30],
  attendance:    [45, 52, 60, 65, 70, 74],
  revenue:       [0, 2000, 4500, 8000, 12000, 18000],
  completion:    [60, 65, 68, 72, 75, 78],
  feedback:      [3.8, 4.0, 4.1, 4.2, 4.3, 4.3],
};

const TRAINER_PERF = [
  { name: 'Younovate Team', workshops: 1, avgAttendance: 78, avgRating: 4.5, revenue: 0 },
  { name: 'Neha',           workshops: 1, avgAttendance: 72, avgRating: 4.3, revenue: 25948 },
  { name: 'Prithika',       workshops: 1, avgAttendance: 65, avgRating: 4.1, revenue: 0 },
  { name: 'Bindu',          workshops: 1, avgAttendance: 80, avgRating: 4.6, revenue: 21956 },
];

function KPICard({ title, value, icon, accent, sub, delta }) {
  return (
    <div style={{ ...S.card, padding: 18 }}>
      <div style={{ width: 36, height: 36, borderRadius: 10, background: `${accent}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
        <i className={`ti ti-${icon}`} style={{ fontSize: 18, color: accent }} />
      </div>
      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.8px', textTransform: 'uppercase', color: '#94A3B8' }}>{title}</div>
      <div style={{ fontSize: 28, fontWeight: 800, color: '#0F172A', lineHeight: 1, marginTop: 6 }}>{value}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
        {delta && <span style={{ fontSize: 12, fontWeight: 700, color: '#10B981' }}>{delta}</span>}
        {sub && <span style={{ fontSize: 12, color: '#64748B' }}>{sub}</span>}
      </div>
    </div>
  );
}

// SVG bar chart
function BarChart({ data, labels, color, height = 100, prefix = '', suffix = '' }) {
  const max = Math.max(...data, 1);
  const w = 300, h = height;
  const barW = (w / data.length) * 0.6;
  const gap  = w / data.length;
  return (
    <div>
      <svg width="100%" viewBox={`0 0 ${w} ${h + 20}`} style={{ display: 'block' }}>
        {data.map((v, i) => {
          const barH = (v / max) * h;
          const x = i * gap + (gap - barW) / 2;
          const y = h - barH;
          return (
            <g key={i}>
              <rect x={x} y={y} width={barW} height={barH} rx={3} fill={color} opacity={0.85} />
              <text x={x + barW / 2} y={h + 14} textAnchor="middle" fontSize={9} fill="#94A3B8" fontFamily="inherit">{labels[i]}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// SVG line chart
function LineChart({ data, labels, color, height = 80 }) {
  const w = 300, h = height;
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const step = w / (data.length - 1 || 1);
  const coords = data.map((v, i) => ({ x: i * step, y: h - ((v - min) / range) * (h - 16) - 8 }));
  const d = coords.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  return (
    <div>
      <svg width="100%" viewBox={`0 0 ${w} ${h + 20}`} style={{ display: 'block' }}>
        <path d={d} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {coords.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={3.5} fill={color} />)}
        {labels.map((l, i) => (
          <text key={i} x={coords[i].x} y={h + 14} textAnchor="middle" fontSize={9} fill="#94A3B8" fontFamily="inherit">{l}</text>
        ))}
      </svg>
    </div>
  );
}

const REPORT_SECTIONS = ['Workshop Performance', 'Revenue', 'Attendance', 'Registrations', 'Completion', 'Feedback', 'Trainer Performance', 'Top Workshops'];

export default function WorkshopReports() {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('Workshop Performance');
  const [dateRange, setDateRange] = useState('6m');

  const total     = WORKSHOPS_MOCK.length;
  const completed = WORKSHOPS_MOCK.filter(w => normalizeWorkshopStatus(w.status) === 'completed').length;
  const totalRegs = WORKSHOP_REGISTRATIONS_MOCK.length;
  const revenue   = WORKSHOPS_MOCK.filter(w => w.billing === 'Paid').reduce((a, w) => a + (w.fee || 499) * (w.registeredStudents || 0), 0);
  const attAvg    = 74;
  const certCount = WORKSHOP_REGISTRATIONS_MOCK.filter(r => r.certificateEligible).length;

  // Top workshops by registrations
  const topWorkshops = [...WORKSHOPS_MOCK]
    .sort((a, b) => b.registeredStudents - a.registeredStudents)
    .map(w => ({
      ...w,
      attPct: WORKSHOP_REGISTRATIONS_MOCK.filter(r => r.workshopId === w.id && r.attendancePct > 0).length
        ? Math.round(WORKSHOP_REGISTRATIONS_MOCK.filter(r => r.workshopId === w.id && r.attendancePct > 0).reduce((a, r) => a + r.attendancePct, 0) / WORKSHOP_REGISTRATIONS_MOCK.filter(r => r.workshopId === w.id && r.attendancePct > 0).length)
        : 0,
      revenue: w.billing === 'Paid' ? (w.fee || 499) * w.registeredStudents : 0,
    }));

  return (
    <div style={S.page}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#0F172A' }}>Reports</h2>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748B' }}>Workshop analytics, performance metrics, and export tools.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <select style={{ padding: '9px 12px', borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 13, fontFamily: 'inherit', color: '#0F172A', background: '#fff', cursor: 'pointer' }} value={dateRange} onChange={e => setDateRange(e.target.value)}>
            <option value="1m">Last 1 Month</option>
            <option value="3m">Last 3 Months</option>
            <option value="6m">Last 6 Months</option>
            <option value="1y">Last 1 Year</option>
          </select>
          {[
            { label: 'Excel', icon: 'file-spreadsheet' },
            { label: 'PDF',   icon: 'file-type-pdf' },
            { label: 'CSV',   icon: 'file-text' },
          ].map(btn => (
            <button key={btn.label} style={S.btnGhost}>
              <i className={`ti ti-${btn.icon}`} style={{ fontSize: 13 }} /> {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 20 }}>
        <KPICard title="Total Workshops"  value={total}          icon="writing"        accent="#6366F1" delta="▲ +2" sub="this month" />
        <KPICard title="Total Revenue"    value={`₹${(revenue/1000).toFixed(0)}K`} icon="currency-rupee" accent="#10B981" delta="▲ +18%" sub="vs last period" />
        <KPICard title="Avg Attendance"   value={`${attAvg}%`}   icon="users"          accent="#3B82F6" delta="▲ +4%" sub="vs last period" />
        <KPICard title="Certificates"     value={certCount}      icon="certificate"    accent="#8B5CF6" delta="▲ +3" sub="this month" />
      </div>

      {/* Section Nav */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
        {REPORT_SECTIONS.map(sec => (
          <button key={sec} onClick={() => setActiveSection(sec)} style={{
            padding: '7px 14px', borderRadius: 9, border: 'none', cursor: 'pointer',
            fontSize: 12, fontWeight: 700, fontFamily: 'inherit',
            background: activeSection === sec ? '#1E3A5F' : '#fff',
            color: activeSection === sec ? '#fff' : '#64748B',
            border: activeSection === sec ? 'none' : '1px solid #E2E8F0',
          }}>
            {sec}
          </button>
        ))}
      </div>

      {/* Charts Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>

        {/* Registrations */}
        <div style={S.card}>
          <div style={S.panelHd}>
            <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>Registrations</span>
            <span style={S.pill}>Monthly</span>
          </div>
          <div style={{ padding: '16px 20px' }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#0F172A', marginBottom: 12 }}>
              {REPORT_DATA.registrations[REPORT_DATA.registrations.length - 1]}
              <span style={{ fontSize: 13, color: '#10B981', fontWeight: 700, marginLeft: 8 }}>▲ +25%</span>
            </div>
            <BarChart data={REPORT_DATA.registrations} labels={MONTHS} color="#3B82F6" />
          </div>
        </div>

        {/* Attendance */}
        <div style={S.card}>
          <div style={S.panelHd}>
            <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>Attendance %</span>
            <span style={S.pill}>Monthly avg</span>
          </div>
          <div style={{ padding: '16px 20px' }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#0F172A', marginBottom: 12 }}>
              {REPORT_DATA.attendance[REPORT_DATA.attendance.length - 1]}%
              <span style={{ fontSize: 13, color: '#10B981', fontWeight: 700, marginLeft: 8 }}>▲ +4%</span>
            </div>
            <LineChart data={REPORT_DATA.attendance} labels={MONTHS} color="#10B981" />
          </div>
        </div>

        {/* Revenue */}
        <div style={S.card}>
          <div style={S.panelHd}>
            <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>Revenue (₹)</span>
            <span style={S.pill}>Paid workshops</span>
          </div>
          <div style={{ padding: '16px 20px' }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#0F172A', marginBottom: 12 }}>
              ₹{(REPORT_DATA.revenue[REPORT_DATA.revenue.length - 1] / 1000).toFixed(0)}K
              <span style={{ fontSize: 13, color: '#10B981', fontWeight: 700, marginLeft: 8 }}>▲ +50%</span>
            </div>
            <BarChart data={REPORT_DATA.revenue} labels={MONTHS} color="#8B5CF6" />
          </div>
        </div>

        {/* Completion */}
        <div style={S.card}>
          <div style={S.panelHd}>
            <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>Completion Rate %</span>
            <span style={S.pill}>Monthly</span>
          </div>
          <div style={{ padding: '16px 20px' }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#0F172A', marginBottom: 12 }}>
              {REPORT_DATA.completion[REPORT_DATA.completion.length - 1]}%
              <span style={{ fontSize: 13, color: '#10B981', fontWeight: 700, marginLeft: 8 }}>▲ +3%</span>
            </div>
            <LineChart data={REPORT_DATA.completion} labels={MONTHS} color="#F59E0B" />
          </div>
        </div>
      </div>

      {/* Trainer Performance */}
      <div style={{ ...S.card, marginBottom: 16, overflow: 'hidden' }}>
        <div style={S.panelHd}>
          <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>Trainer Performance</span>
          <span style={S.pill}>{TRAINER_PERF.length} trainers</span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>{['Trainer','Workshops','Avg Attendance','Avg Rating','Revenue'].map(h => <th key={h} style={S.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {TRAINER_PERF.map((t, i) => (
                <tr key={t.name} style={{ background: i % 2 ? '#FAFAFA' : '#fff' }}>
                  <td style={S.td}><span style={{ fontWeight: 700, color: '#0F172A' }}>{t.name}</span></td>
                  <td style={S.td}>{t.workshops}</td>
                  <td style={S.td}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 60, height: 6, background: '#F1F5F9', borderRadius: 3 }}>
                        <div style={{ width: `${t.avgAttendance}%`, height: '100%', background: '#10B981', borderRadius: 3 }} />
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 700 }}>{t.avgAttendance}%</span>
                    </div>
                  </td>
                  <td style={S.td}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <i className="ti ti-star-filled" style={{ fontSize: 12, color: '#F59E0B' }} />
                      <span style={{ fontWeight: 700 }}>{t.avgRating}</span>
                    </div>
                  </td>
                  <td style={S.td}>{t.revenue > 0 ? `₹${t.revenue.toLocaleString()}` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top Workshops */}
      <div style={{ ...S.card, overflow: 'hidden' }}>
        <div style={S.panelHd}>
          <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>Top Workshops</span>
          <span style={S.pill}>By registrations</span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 800 }}>
            <thead>
              <tr>{['#','Workshop','Mode','Registrations','Attendance %','Revenue','Status'].map(h => <th key={h} style={S.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {topWorkshops.map((w, i) => (
                <tr key={w.id} style={{ background: i % 2 ? '#FAFAFA' : '#fff' }}>
                  <td style={{ ...S.td, fontWeight: 800, color: '#94A3B8' }}>#{i + 1}</td>
                  <td style={S.td}>
                    <div style={{ fontWeight: 700, color: '#0F172A' }}>{w.name}</div>
                    <div style={{ fontSize: 11, color: '#94A3B8' }}>{w.trainer}</div>
                  </td>
                  <td style={S.td}>{w.mode}</td>
                  <td style={S.td}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontWeight: 700 }}>{w.registeredStudents}</span>
                      <span style={{ fontSize: 11, color: '#94A3B8' }}>/ {w.seats}</span>
                    </div>
                  </td>
                  <td style={S.td}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div style={{ width: 50, height: 5, background: '#F1F5F9', borderRadius: 3 }}>
                        <div style={{ width: `${w.attPct}%`, height: '100%', background: '#10B981', borderRadius: 3 }} />
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 700 }}>{w.attPct}%</span>
                    </div>
                  </td>
                  <td style={S.td}>{w.revenue > 0 ? `₹${w.revenue.toLocaleString()}` : 'Free'}</td>
                  <td style={S.td}>
                    <span style={{
                      background: normalizeWorkshopStatus(w.status) === 'completed' ? '#D1FAE5' : '#DBEAFE',
                      color: normalizeWorkshopStatus(w.status) === 'completed' ? '#065F46' : '#1E40AF',
                      padding: '3px 10px', borderRadius: 999, fontSize: 11, fontWeight: 700, textTransform: 'capitalize',
                    }}>
                      {normalizeWorkshopStatus(w.status)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
