import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchTrainerWorkshops,
  fetchParticipants,
  startWorkshop,
  endWorkshop,
  setSelectedWorkshop,
  selectTrainerWorkshops,
  selectWorkshopsStatus,
  selectWorkshopParticipants,
  selectWorkshopActionStatus,
  selectWorkshopActionError,
  selectSelectedWorkshopId,
  clearActionError,
} from '../../features/Trainer/trainerWorkshopSlice';
import { C, S, Pill, Spinner, Empty, PageHeader, StatusBadge, fmtDate, WorkshopSelector } from './workshopShared';

const CSS = `@keyframes spin{to{transform:rotate(360deg)}} @keyframes pulse{0%,100%{opacity:1}50%{opacity:.3}} .ws-btn:hover{opacity:.85}`;

export default function LiveWorkshop() {
  const dispatch     = useDispatch();
  const workshops    = useSelector(selectTrainerWorkshops);
  const wsStatus     = useSelector(selectWorkshopsStatus);
  const actionStatus = useSelector(selectWorkshopActionStatus);
  const actionError  = useSelector(selectWorkshopActionError);
  const selectedId   = useSelector(selectSelectedWorkshopId);

  const [announcement, setAnnouncement] = useState('');
  const [announcements, setAnnouncements] = useState([]);
  const [copied, setCopied] = useState(false);

  const selected = workshops.find(w => w._id === selectedId) || workshops[0] || null;
  const participants = useSelector(selectWorkshopParticipants(selected?._id));

  useEffect(() => {
    dispatch(fetchTrainerWorkshops());
  }, [dispatch]);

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

  const handleStart = () => {
    if (!selected) return;
    dispatch(startWorkshop(selected._id));
  };

  const handleEnd = () => {
    if (!selected) return;
    dispatch(endWorkshop(selected._id));
  };

  const copyLink = () => {
    const link = selected?.meetingLink || `https://meet.youva.in/workshop-${selected?._id}`;
    navigator.clipboard?.writeText(link).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
  };

  const postAnnouncement = () => {
    if (!announcement.trim()) return;
    setAnnouncements(prev => [{ text: announcement.trim(), time: new Date() }, ...prev]);
    setAnnouncement('');
  };

  const isLive      = selected?.status === 'Live';
  const canStart    = selected && ['Published', 'Draft'].includes(selected.status);
  const meetingLink = selected?.meetingLink || (selected ? `https://meet.youva.in/workshop-${selected._id}` : '');

  const joined    = participants.filter(p => p.attendance?.attendanceStatus === 'Present' || p.attendance?.attendanceStatus === 'Partial');
  const notJoined = participants.filter(p => !p.attendance || p.attendance?.attendanceStatus === 'Absent');

  return (
    <div style={S.page}>
      <style>{CSS}</style>

      <PageHeader title="Live Workshop" subtitle="Conduct your assigned workshop session.">
        <WorkshopSelector workshops={workshops} selectedId={selected?._id} onSelect={handleSelect} />
      </PageHeader>

      {wsStatus === 'loading' && !workshops.length ? <Spinner /> : !selected ? (
        <Empty icon="🎙️" msg="No workshops assigned to you yet." />
      ) : (
        <>
          {/* Workshop Info + Controls */}
          <div style={{ ...S.card, marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
                  {isLive && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: 5, background: '#fee2e2', color: '#dc2626', fontSize: '0.72rem', fontWeight: 700, padding: '3px 10px', borderRadius: 99 }}>
                      <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#dc2626', animation: 'pulse 1s infinite' }} /> LIVE
                    </span>
                  )}
                  <StatusBadge status={selected.status} />
                  <Pill bg="#f1f5f9" color="#475569">{selected.mode}</Pill>
                  <Pill bg="#f1f5f9" color="#475569">{selected.duration} min</Pill>
                </div>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: C.text1, margin: '0 0 4px' }}>{selected.title}</h2>
                <div style={{ fontSize: '0.82rem', color: C.text3 }}>
                  {selected.trainerId?.name || 'Trainer'} · {fmtDate(selected.date)} · {selected.time}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {canStart && (
                  <button style={S.btnGreen} onClick={handleStart} disabled={actionStatus === 'loading'} className="ws-btn">
                    <i className="ti ti-player-play" style={{ fontSize: 14 }} />
                    {actionStatus === 'loading' ? 'Starting…' : 'Start Session'}
                  </button>
                )}
                {isLive && (
                  <button style={S.btnRed} onClick={handleEnd} disabled={actionStatus === 'loading'} className="ws-btn">
                    <i className="ti ti-player-stop" style={{ fontSize: 14 }} />
                    {actionStatus === 'loading' ? 'Ending…' : 'End Session'}
                  </button>
                )}
                <button style={S.btnGhost} onClick={copyLink} className="ws-btn">
                  <i className={`ti ti-${copied ? 'check' : 'copy'}`} style={{ fontSize: 13 }} />
                  {copied ? 'Copied!' : 'Copy Link'}
                </button>
              </div>
            </div>

            {actionError && (
              <div style={{ marginTop: 12, background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '8px 12px', fontSize: '0.78rem', color: '#b91c1c' }}>
                ⚠️ {actionError}
                <button onClick={() => dispatch(clearActionError())} style={{ marginLeft: 8, background: 'none', border: 'none', cursor: 'pointer', color: '#b91c1c', fontWeight: 700 }}>✕</button>
              </div>
            )}

            {/* Meeting Link */}
            <div style={{ marginTop: 16, padding: '12px 14px', background: '#f8fafc', borderRadius: 8, border: `1px solid ${C.border}` }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: C.text4, textTransform: 'uppercase', letterSpacing: '0.7px', marginBottom: 6 }}>Meeting Link</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ flex: 1, fontSize: '0.84rem', color: C.text2, fontFamily: 'monospace', wordBreak: 'break-all' }}>{meetingLink}</span>
                <button style={S.btnGhost} onClick={copyLink} className="ws-btn">
                  <i className={`ti ti-${copied ? 'check' : 'copy'}`} style={{ fontSize: 13 }} />
                </button>
                {meetingLink.startsWith('http') && (
                  <a href={meetingLink} target="_blank" rel="noreferrer" style={{ ...S.btnPri, textDecoration: 'none' }}>
                    <i className="ti ti-external-link" style={{ fontSize: 13 }} /> Open
                  </a>
                )}
              </div>
            </div>

            {/* Stats row */}
            <div style={{ display: 'flex', gap: 24, marginTop: 16, flexWrap: 'wrap' }}>
              {[
                { label: 'Registered',  value: participants.length,  color: C.accent },
                { label: 'Joined',      value: joined.length,        color: '#16a34a' },
                { label: 'Not Joined',  value: notJoined.length,     color: '#d97706' },
                { label: 'Duration',    value: `${selected.duration} min`, color: C.text3 },
              ].map(stat => (
                <div key={stat.label} style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '1.4rem', fontWeight: 800, color: stat.color }}>{stat.value}</div>
                  <div style={{ fontSize: '0.72rem', color: C.text4, fontWeight: 600, marginTop: 2 }}>{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>

            {/* Participants */}
            <div style={{ ...S.card, padding: 0, overflow: 'hidden' }}>
              <div style={{ padding: '14px 16px', borderBottom: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 700, fontSize: '0.92rem' }}>Participants</span>
                <span style={{ fontSize: '0.75rem', color: C.text4 }}>{participants.length} registered</span>
              </div>
              <div style={{ maxHeight: 320, overflowY: 'auto' }}>
                {participants.length === 0 ? (
                  <Empty icon="👥" msg="No participants yet" />
                ) : participants.map(p => {
                  const att = p.attendance;
                  const isPresent = att?.attendanceStatus === 'Present' || att?.attendanceStatus === 'Partial';
                  return (
                    <div key={p._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', borderBottom: `1px solid #f3f4f6` }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: C.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '0.8rem', fontWeight: 700, flexShrink: 0 }}>
                          {(p.studentId?.name || 'S')[0].toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontSize: '0.84rem', fontWeight: 600, color: C.text1 }}>{p.studentId?.name || '—'}</div>
                          <div style={{ fontSize: '0.72rem', color: C.text4 }}>{p.studentId?.email}</div>
                        </div>
                      </div>
                      <span style={{ background: isPresent ? '#dcfce7' : '#f3f4f6', color: isPresent ? '#15803d' : C.text4, padding: '2px 8px', borderRadius: 99, fontSize: '0.71rem', fontWeight: 700 }}>
                        {att?.attendanceStatus || 'Pending'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Announcements */}
            <div style={{ ...S.card, padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <div style={{ padding: '14px 16px', borderBottom: `1px solid ${C.border}` }}>
                <span style={{ fontWeight: 700, fontSize: '0.92rem' }}>Announcements</span>
              </div>
              <div style={{ padding: '12px 16px', borderBottom: `1px solid ${C.border}` }}>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    value={announcement}
                    onChange={e => setAnnouncement(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && postAnnouncement()}
                    placeholder="Type an announcement and press Enter…"
                    style={{ ...S.input, flex: 1 }}
                  />
                  <button style={S.btnPri} onClick={postAnnouncement} className="ws-btn">
                    <i className="ti ti-send" style={{ fontSize: 13 }} />
                  </button>
                </div>
              </div>
              <div style={{ flex: 1, overflowY: 'auto', maxHeight: 240 }}>
                {announcements.length === 0 ? (
                  <Empty icon="📢" msg="No announcements yet" />
                ) : announcements.map((a, i) => (
                  <div key={i} style={{ padding: '10px 16px', borderBottom: `1px solid #f3f4f6` }}>
                    <div style={{ fontSize: '0.84rem', color: C.text2 }}>{a.text}</div>
                    <div style={{ fontSize: '0.72rem', color: C.text4, marginTop: 3 }}>{a.time.toLocaleTimeString()}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
