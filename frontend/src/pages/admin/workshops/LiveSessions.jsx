import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  WORKSHOPS_MOCK,
  WORKSHOP_REGISTRATIONS_MOCK,
  normalizeWorkshopStatus,
  formatDateTime,
  formatShortDate,
} from './workshopMockData';

const S = {
  page:    { padding: '20px 28px', fontFamily: 'Public Sans, system-ui, sans-serif', background: '#F1F5F9', minHeight: '100vh' },
  card:    { background: '#fff', border: '1px solid #E2E8F0', borderRadius: 16, boxShadow: '0 1px 3px rgba(15,23,42,.05),0 4px 16px rgba(30,58,95,.06)' },
  panelHd: { padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9' },
  btnPri:  { background: '#1E3A5F', color: '#fff', border: 'none', padding: '9px 16px', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 6 },
  btnGhost:{ background: '#fff', color: '#475569', border: '1px solid #E2E8F0', padding: '9px 14px', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 6 },
  btnGreen:{ background: '#10B981', color: '#fff', border: 'none', padding: '9px 16px', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 6 },
  btnRed:  { background: '#EF4444', color: '#fff', border: 'none', padding: '9px 16px', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 6 },
  th:      { padding: '10px 14px', fontSize: 11, fontWeight: 700, letterSpacing: '.7px', textTransform: 'uppercase', color: '#94A3B8', background: '#F8FAFC', textAlign: 'left' },
  td:      { padding: '11px 14px', fontSize: 13, color: '#334155', borderBottom: '1px solid #F1F5F9' },
  pill:    { fontSize: 11, color: '#94A3B8', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 20, padding: '3px 10px', fontWeight: 600 },
};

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

function SessionCard({ workshop, onSelect, isActive }) {
  const n = normalizeWorkshopStatus(workshop.status);
  const isLive = n === 'upcoming' || new Date(workshop.date).toDateString() === new Date().toDateString();
  return (
    <div
      onClick={() => onSelect(workshop)}
      style={{
        ...S.card,
        padding: 16, cursor: 'pointer',
        border: isActive ? '2px solid #1E3A5F' : '1px solid #E2E8F0',
        transition: 'all 0.15s',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 4 }}>{workshop.name}</div>
          <div style={{ fontSize: 12, color: '#64748B' }}>{workshop.trainer} · {workshop.mode}</div>
          <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 4 }}>{formatShortDate(workshop.date)} · {workshop.time}</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
          {isLive && (
            <span style={{ background: '#FEF2F2', color: '#DC2626', padding: '2px 8px', borderRadius: 999, fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#DC2626', display: 'inline-block' }} />
              LIVE
            </span>
          )}
          <span style={{ fontSize: 12, color: '#64748B' }}>{workshop.registeredStudents} registered</span>
        </div>
      </div>
    </div>
  );
}

export default function LiveSessions() {
  const navigate = useNavigate();
  const [selectedSession, setSelectedSession] = useState(null);
  const [sessionActive, setSessionActive] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const [announcements, setAnnouncements] = useState([
    { text: 'Welcome to the workshop! Please keep your mic muted.', time: new Date() },
  ]);

  const today = WORKSHOPS_MOCK.filter(w => new Date(w.date).toDateString() === new Date().toDateString());
  const upcoming = WORKSHOPS_MOCK.filter(w => normalizeWorkshopStatus(w.status) === 'upcoming');
  const completed = WORKSHOPS_MOCK.filter(w => normalizeWorkshopStatus(w.status) === 'completed');

  const sessionRegs = selectedSession
    ? WORKSHOP_REGISTRATIONS_MOCK.filter(r => r.workshopId === selectedSession.id)
    : [];

  const joined    = sessionRegs.filter(r => r.attendanceStatus === 'Joined' || r.attendanceStatus === 'Completed');
  const notJoined = sessionRegs.filter(r => r.attendanceStatus === 'No Show' || !r.attendanceStatus);

  const postAnnouncement = () => {
    if (!announcement.trim()) return;
    setAnnouncements(prev => [{ text: announcement.trim(), time: new Date() }, ...prev]);
    setAnnouncement('');
  };

  const copyLink = () => {
    navigator.clipboard?.writeText('https://meet.youva.in/workshop-' + (selectedSession?.id || 'demo'));
  };

  return (
    <div style={S.page}>
      {/* Header */}
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#0F172A' }}>Live Sessions</h2>
        <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748B' }}>Manage and conduct live workshop sessions.</p>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 20 }}>
        <KPICard title="Today's Workshops"      value={today.length}    icon="calendar-event" accent="#EF4444" sub="Happening today" />
        <KPICard title="Upcoming Live Sessions" value={upcoming.length} icon="clock"          accent="#3B82F6" sub="Scheduled" />
        <KPICard title="Completed Sessions"     value={completed.length}icon="circle-check"   accent="#10B981" sub="All time" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 16 }}>

        {/* Session List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {today.length > 0 && (
            <>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: '#94A3B8', padding: '0 4px' }}>Today</div>
              {today.map(w => <SessionCard key={w.id} workshop={w} onSelect={setSelectedSession} isActive={selectedSession?.id === w.id} />)}
            </>
          )}
          {upcoming.length > 0 && (
            <>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: '#94A3B8', padding: '4px 4px 0' }}>Upcoming</div>
              {upcoming.map(w => <SessionCard key={w.id} workshop={w} onSelect={setSelectedSession} isActive={selectedSession?.id === w.id} />)}
            </>
          )}
          {completed.length > 0 && (
            <>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: '#94A3B8', padding: '4px 4px 0' }}>Completed</div>
              {completed.map(w => <SessionCard key={w.id} workshop={w} onSelect={setSelectedSession} isActive={selectedSession?.id === w.id} />)}
            </>
          )}
        </div>

        {/* Session Detail Panel */}
        {selectedSession ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

            {/* Workshop Details + Controls */}
            <div style={S.card}>
              <div style={S.panelHd}>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: '#0F172A' }}>{selectedSession.name}</div>
                  <div style={{ fontSize: 13, color: '#64748B', marginTop: 2 }}>{selectedSession.trainer} · {selectedSession.mode} · {formatDateTime(selectedSession.date)} {selectedSession.time}</div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {!sessionActive ? (
                    <button style={S.btnGreen} onClick={() => setSessionActive(true)}>
                      <i className="ti ti-player-play" style={{ fontSize: 14 }} /> Start Session
                    </button>
                  ) : (
                    <button style={S.btnRed} onClick={() => setSessionActive(false)}>
                      <i className="ti ti-player-stop" style={{ fontSize: 14 }} /> End Session
                    </button>
                  )}
                  <button style={S.btnGhost} onClick={copyLink}>
                    <i className="ti ti-copy" style={{ fontSize: 14 }} /> Copy Link
                  </button>
                </div>
              </div>

              {/* Meeting Link */}
              <div style={{ padding: '14px 20px', borderBottom: '1px solid #F1F5F9' }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#64748B', marginBottom: 6 }}>MEETING LINK</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ flex: 1, background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 8, padding: '8px 12px', fontSize: 13, color: '#334155', fontFamily: 'monospace' }}>
                    https://meet.youva.in/workshop-{selectedSession.id}
                  </div>
                  <button style={{ ...S.btnGhost, padding: '8px 12px' }} onClick={copyLink}>
                    <i className="ti ti-copy" style={{ fontSize: 13 }} />
                  </button>
                </div>
              </div>

              {/* Session Status */}
              <div style={{ padding: '12px 20px', display: 'flex', gap: 20 }}>
                {[
                  { label: 'Total Registered', value: selectedSession.registeredStudents, color: '#3B82F6' },
                  { label: 'Joined',            value: joined.length,                     color: '#10B981' },
                  { label: 'Not Joined',        value: notJoined.length,                  color: '#F59E0B' },
                  { label: 'Duration',          value: `${selectedSession.durationMinutes} min`, color: '#8B5CF6' },
                ].map(stat => (
                  <div key={stat.label} style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 20, fontWeight: 800, color: stat.color }}>{stat.value}</div>
                    <div style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600, marginTop: 2 }}>{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>

              {/* Participants */}
              <div style={S.card}>
                <div style={S.panelHd}>
                  <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>Participants</span>
                  <span style={S.pill}>{sessionRegs.length} total</span>
                </div>
                <div style={{ maxHeight: 280, overflowY: 'auto' }}>
                  {sessionRegs.length === 0 ? (
                    <div style={{ padding: 24, textAlign: 'center', color: '#94A3B8', fontSize: 13 }}>No registrations yet</div>
                  ) : sessionRegs.map(r => (
                    <div key={r.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', borderBottom: '1px solid #F8FAFC' }}>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>{r.fullName}</div>
                        <div style={{ fontSize: 11, color: '#94A3B8' }}>{r.email}</div>
                      </div>
                      <span style={{
                        background: r.attendanceStatus === 'Joined' || r.attendanceStatus === 'Completed' ? '#D1FAE5' : '#FEF3C7',
                        color: r.attendanceStatus === 'Joined' || r.attendanceStatus === 'Completed' ? '#065F46' : '#92400E',
                        padding: '2px 8px', borderRadius: 999, fontSize: 11, fontWeight: 700,
                      }}>
                        {r.attendanceStatus || 'Pending'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Announcements */}
              <div style={S.card}>
                <div style={S.panelHd}>
                  <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>Announcements</span>
                </div>
                <div style={{ padding: '12px 16px', borderBottom: '1px solid #F1F5F9' }}>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      value={announcement}
                      onChange={e => setAnnouncement(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && postAnnouncement()}
                      placeholder="Type an announcement…"
                      style={{ flex: 1, padding: '8px 12px', borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 13, fontFamily: 'inherit', outline: 'none' }}
                    />
                    <button style={{ ...S.btnPri, padding: '8px 12px' }} onClick={postAnnouncement}>
                      <i className="ti ti-send" style={{ fontSize: 13 }} />
                    </button>
                  </div>
                </div>
                <div style={{ maxHeight: 220, overflowY: 'auto' }}>
                  {announcements.map((a, i) => (
                    <div key={i} style={{ padding: '10px 16px', borderBottom: '1px solid #F8FAFC' }}>
                      <div style={{ fontSize: 13, color: '#334155' }}>{a.text}</div>
                      <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 3 }}>{a.time.toLocaleTimeString()}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Attendance Table */}
            <div style={S.card}>
              <div style={S.panelHd}>
                <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>Live Attendance</span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button style={{ ...S.btnGhost, padding: '6px 12px', fontSize: 12 }}>
                    <i className="ti ti-file-spreadsheet" style={{ fontSize: 12 }} /> Export
                  </button>
                </div>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>{['Student','Email','Join Time','Status','Attendance %'].map(h => <th key={h} style={S.th}>{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {sessionRegs.length === 0 ? (
                      <tr><td colSpan={5} style={{ ...S.td, textAlign: 'center', color: '#94A3B8' }}>No participants yet</td></tr>
                    ) : sessionRegs.map(r => (
                      <tr key={r.id}>
                        <td style={S.td}><span style={{ fontWeight: 700 }}>{r.fullName}</span></td>
                        <td style={S.td}>{r.email}</td>
                        <td style={S.td}>{r.attendanceStatus === 'Joined' ? '10:05 AM' : '—'}</td>
                        <td style={S.td}>
                          <span style={{ background: r.attendanceStatus === 'Joined' || r.attendanceStatus === 'Completed' ? '#D1FAE5' : '#FEF3C7', color: r.attendanceStatus === 'Joined' || r.attendanceStatus === 'Completed' ? '#065F46' : '#92400E', padding: '2px 8px', borderRadius: 999, fontSize: 11, fontWeight: 700 }}>
                            {r.attendanceStatus || 'Pending'}
                          </span>
                        </td>
                        <td style={S.td}>{r.attendancePct > 0 ? `${r.attendancePct}%` : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        ) : (
          <div style={{ ...S.card, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 400 }}>
            <div style={{ textAlign: 'center', color: '#94A3B8' }}>
              <i className="ti ti-video" style={{ fontSize: 48, display: 'block', marginBottom: 12 }} />
              <div style={{ fontSize: 15, fontWeight: 700 }}>Select a session to manage</div>
              <div style={{ fontSize: 13, marginTop: 4 }}>Click any workshop from the list on the left</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
