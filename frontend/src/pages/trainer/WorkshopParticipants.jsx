import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchTrainerWorkshops,
  fetchParticipants,
  markWorkshopAttendance,
  setSelectedWorkshop,
  selectTrainerWorkshops,
  selectWorkshopParticipants,
  selectSelectedWorkshopId,
} from '../../features/Trainer/trainerWorkshopSlice';
import { S, Pill, Spinner, Empty, PageHeader, KPICard, fmtDate, WorkshopSelector } from './workshopShared';

const CSS = `@keyframes spin{to{transform:rotate(360deg)}} .ws-row:hover{background:#f9fafb!important} .ws-btn:hover{opacity:.85}`;

export default function WorkshopParticipants() {
  const dispatch     = useDispatch();
  const workshops    = useSelector(selectTrainerWorkshops);
  const selectedId   = useSelector(selectSelectedWorkshopId);
  const selected     = workshops.find(w => w._id === selectedId) || workshops[0] || null;
  const participants = useSelector(selectWorkshopParticipants(selected?._id));

  const [search,  setSearch]  = useState('');
  const [marking, setMarking] = useState({});
  const [markErr, setMarkErr] = useState(null);

  useEffect(() => { dispatch(fetchTrainerWorkshops()); }, [dispatch]);

  useEffect(() => {
    if (selected?._id) {
      dispatch(fetchParticipants(selected._id));
      if (!selectedId) dispatch(setSelectedWorkshop(selected._id));
    }
  }, [selected?._id, dispatch]);

  const handleSelect = (id) => {
    dispatch(setSelectedWorkshop(id));
    dispatch(fetchParticipants(id));
  };

  const markAtt = async (studentId, status) => {
    if (!selected) return;
    setMarking(m => ({ ...m, [studentId]: 'loading' }));
    setMarkErr(null);
    try {
      await dispatch(markWorkshopAttendance({
        workshopId: selected._id,
        studentId,
        attendanceStatus: status,
        duration: status === 'Present' ? selected.duration : status === 'Partial' ? Math.floor(selected.duration / 2) : 0,
      })).unwrap();
    } catch (e) {
      setMarkErr(String(e));
    } finally {
      setMarking(m => ({ ...m, [studentId]: 'done' }));
    }
  };

  const filtered = participants.filter(p => {
    const q = search.trim().toLowerCase();
    return !q || (p.studentId?.name || '').toLowerCase().includes(q) || (p.studentId?.email || '').toLowerCase().includes(q);
  });

  const present = participants.filter(p => p.attendance?.attendanceStatus === 'Present').length;
  const absent  = participants.filter(p => !p.attendance || p.attendance?.attendanceStatus === 'Absent').length;
  const certs   = participants.filter(p => ['Issued','Eligible'].includes(p.certificate?.status)).length;

  return (
    <div style={S.page}>
      <style>{CSS}</style>
      <PageHeader title="Participants" subtitle="View registered participants and mark attendance.">
        <WorkshopSelector workshops={workshops} selectedId={selected?._id} onSelect={handleSelect} />
      </PageHeader>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 14, marginBottom: 24 }}>
        <KPICard title="Total Registered" value={participants.length} icon="users"        accent="#6366f1" />
        <KPICard title="Present"          value={present}            icon="circle-check"  accent="#16a34a" />
        <KPICard title="Absent"           value={absent}             icon="circle-x"      accent="#dc2626" />
        <KPICard title="Certs Eligible"   value={certs}              icon="certificate"   accent="#7c3aed" />
      </div>

      {markErr && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '8px 14px', marginBottom: 14, fontSize: '0.78rem', color: '#b91c1c' }}>
          ⚠️ {markErr}
        </div>
      )}

      <div style={{ position: 'relative', maxWidth: 320, marginBottom: 16 }}>
        <i className="ti ti-search" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', fontSize: 14 }} />
        <input style={{ ...S.input, paddingLeft: 32 }} value={search} onChange={e => setSearch(e.target.value)} placeholder="Search participants…" />
      </div>

      {!selected ? <Empty icon="👥" msg="Select a workshop to view participants." /> : (
        <div style={{ ...S.card, padding: 0, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 860 }}>
              <thead>
                <tr>{['Student','Email','Phone','College','Attendance %','Certificate','Status','Mark Attendance'].map(h => <th key={h} style={S.th}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={8} style={{ padding: 40, textAlign: 'center', color: '#9ca3af' }}>
                    {participants.length === 0 ? 'No participants registered yet.' : 'No participants match your search.'}
                  </td></tr>
                ) : filtered.map((p, i) => {
                  const st  = p.studentId || {};
                  const att = p.attendance;
                  const cert = p.certificate;
                  const pct = att?.attendancePct ?? 0;
                  const isLoading = marking[st._id] === 'loading';
                  return (
                    <tr key={p._id} className="ws-row" style={{ background: i % 2 ? '#fafafa' : '#fff' }}>
                      <td style={S.td}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{ width: 30, height: 30, borderRadius: '50%', background: '#6366f1', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '0.78rem', fontWeight: 700, flexShrink: 0 }}>
                            {(st.name || 'S')[0].toUpperCase()}
                          </div>
                          <span style={{ fontWeight: 600, color: '#111827' }}>{st.name || '—'}</span>
                        </div>
                      </td>
                      <td style={S.td}>{st.email || '—'}</td>
                      <td style={S.td}>{st.phone || '—'}</td>
                      <td style={S.td}>{st.collegeName || '—'}</td>
                      <td style={S.td}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <div style={{ width: 50, height: 5, background: '#e5e7eb', borderRadius: 3 }}>
                            <div style={{ width: `${pct}%`, height: '100%', background: pct >= 60 ? '#16a34a' : pct > 0 ? '#d97706' : '#e5e7eb', borderRadius: 3 }} />
                          </div>
                          <span style={{ fontSize: '0.78rem', fontWeight: 700 }}>{pct}%</span>
                        </div>
                      </td>
                      <td style={S.td}>
                        {cert ? (
                          <Pill bg={cert.status === 'Issued' ? '#dcfce7' : '#fef9c3'} color={cert.status === 'Issued' ? '#15803d' : '#92400e'}>{cert.status}</Pill>
                        ) : <span style={{ color: '#9ca3af' }}>—</span>}
                      </td>
                      <td style={S.td}>
                        <Pill
                          bg={att?.attendanceStatus === 'Present' ? '#dcfce7' : att?.attendanceStatus === 'Absent' ? '#fee2e2' : '#f3f4f6'}
                          color={att?.attendanceStatus === 'Present' ? '#15803d' : att?.attendanceStatus === 'Absent' ? '#b91c1c' : '#9ca3af'}>
                          {att?.attendanceStatus || 'Pending'}
                        </Pill>
                      </td>
                      <td style={S.td}>
                        <div style={{ display: 'flex', gap: 4 }}>
                          {['Present','Absent','Partial'].map(status => (
                            <button key={status} title={`Mark ${status}`} className="ws-btn"
                              disabled={isLoading}
                              onClick={() => markAtt(st._id, status)}
                              style={{
                                padding: '4px 8px', borderRadius: 6, border: '1px solid #e5e7eb',
                                background: att?.attendanceStatus === status ? (status === 'Present' ? '#dcfce7' : status === 'Absent' ? '#fee2e2' : '#fef9c3') : '#f8fafc',
                                color: att?.attendanceStatus === status ? (status === 'Present' ? '#15803d' : status === 'Absent' ? '#b91c1c' : '#92400e') : '#6b7280',
                                fontSize: '0.72rem', fontWeight: 700, cursor: isLoading ? 'wait' : 'pointer',
                              }}>
                              {isLoading ? '…' : status === 'Present' ? '✓ Present' : status === 'Absent' ? '✗ Absent' : '~ Partial'}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div style={{ padding: '10px 16px', borderTop: '1px solid #e5e7eb', fontSize: '0.75rem', color: '#9ca3af' }}>
            {filtered.length} of {participants.length} participants
          </div>
        </div>
      )}
    </div>
  );
}
