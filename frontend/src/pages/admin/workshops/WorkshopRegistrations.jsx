import React, { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchWorkshopRegistrations,
  updateWorkshopRegistration,
  deleteWorkshopRegistration,
  selectWsRegistrations,
  selectWsRegistrationsMeta,
  selectWsRegistrationsStatus,
} from '../../../features/workshops/workshopSlice';

const S = {
  page:  { padding: '20px 28px', fontFamily: 'Public Sans, system-ui, sans-serif', background: '#F1F5F9', minHeight: '100vh' },
  card:  { background: '#fff', border: '1px solid #E2E8F0', borderRadius: 16, boxShadow: '0 1px 3px rgba(15,23,42,.05),0 4px 16px rgba(30,58,95,.06)' },
  input: { width: '100%', boxSizing: 'border-box', padding: '9px 12px', borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 13, fontFamily: 'inherit', color: '#0F172A', background: '#fff', outline: 'none' },
  th:    { padding: '10px 14px', fontSize: 11, fontWeight: 700, letterSpacing: '.7px', textTransform: 'uppercase', color: '#94A3B8', background: '#F8FAFC', textAlign: 'left', whiteSpace: 'nowrap' },
  td:    { padding: '11px 14px', fontSize: 13, color: '#334155', borderBottom: '1px solid #F1F5F9' },
  btnPri:  { background: '#1E3A5F', color: '#fff', border: 'none', padding: '9px 16px', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' },
  btnGhost:{ background: '#fff', color: '#475569', border: '1px solid #E2E8F0', padding: '9px 14px', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' },
};

const STATUS_CFG = {
  Registered: ['#DBEAFE','#1E40AF'],
  Approved:   ['#D1FAE5','#065F46'],
  Rejected:   ['#FEE2E2','#991B1B'],
  Cancelled:  ['#F1F5F9','#475569'],
};

function StatusBadge({ status }) {
  const [bg, fg] = STATUS_CFG[status] || STATUS_CFG.Registered;
  return <span style={{ background: bg, color: fg, padding: '3px 10px', borderRadius: 999, fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap' }}>{status}</span>;
}

const fmt = (d) => {
  try { return new Date(d).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: '2-digit' }); }
  catch { return '—'; }
};

export default function WorkshopRegistrationsAdmin() {
  const dispatch = useDispatch();
  const registrations = useSelector(selectWsRegistrations);
  const meta = useSelector(selectWsRegistrationsMeta);
  const status = useSelector(selectWsRegistrationsStatus);

  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [page, setPage] = useState(1);
  const [viewReg, setViewReg] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const load = (p = page) => {
    dispatch(fetchWorkshopRegistrations({
      page: p, limit: 20,
      search: search || undefined,
      status: filterStatus || undefined,
    }));
  };

  useEffect(() => { load(1); setPage(1); }, [filterStatus]);

  useEffect(() => {
    const t = setTimeout(() => { load(1); setPage(1); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => { load(page); }, [page]);

  const handleStatusUpdate = async (id, newStatus) => {
    setBusyId(id);
    await dispatch(updateWorkshopRegistration({ id, registrationStatus: newStatus }));
    setBusyId(null);
    load(page);
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete registration for "${name}"?`)) return;
    setBusyId(id);
    await dispatch(deleteWorkshopRegistration(id));
    setBusyId(null);
    load(page);
  };

  const counts = useMemo(() => {
    const c = { total: meta?.total ?? registrations.length };
    ['Registered','Approved','Rejected'].forEach(s => {
      c[s] = registrations.filter(r => r.registrationStatus === s).length;
    });
    return c;
  }, [registrations, meta]);

  return (
    <div style={S.page}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 18, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#0F172A' }}>Workshop Registrations</h2>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748B' }}>
            {meta?.total ?? registrations.length} total · {counts.Registered ?? 0} registered · {counts.Approved ?? 0} approved · {counts.Rejected ?? 0} rejected
          </p>
        </div>
        <button style={S.btnGhost} onClick={() => load(page)}>↻ Refresh</button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1 1 280px' }}>
          <i className="ti ti-search" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8', fontSize: 14 }} />
          <input style={{ ...S.input, paddingLeft: 32 }} value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, email, phone, college…" />
        </div>
        <select style={{ ...S.input, flex: '0 0 180px' }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="Registered">Registered</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <div style={{ ...S.card, overflow: 'hidden' }}>
        {status === 'loading' ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#94A3B8' }}>Loading registrations...</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 900 }}>
              <thead>
                <tr>
                  {['Student','Email','Phone','Workshop','College','Qualification','Date','Status','Actions'].map(h => (
                    <th key={h} style={S.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {registrations.length === 0 ? (
                  <tr><td colSpan={9} style={{ ...S.td, textAlign: 'center', padding: 40, color: '#94A3B8' }}>
                    No registrations found.
                  </td></tr>
                ) : registrations.map((r, i) => (
                  <tr key={r._id} style={{ background: i % 2 ? '#FAFAFA' : '#fff' }}>
                    <td style={S.td}><span style={{ fontWeight: 700, color: '#0F172A' }}>{r.fullName}</span></td>
                    <td style={S.td}>{r.email}</td>
                    <td style={S.td}>{r.phone}</td>
                    <td style={S.td}>{r.workshopName || r.workshopId?.title || '—'}</td>
                    <td style={S.td}>{r.college || '—'}</td>
                    <td style={S.td}>{r.qualification || '—'}</td>
                    <td style={S.td}>{fmt(r.registrationDate || r.createdAt)}</td>
                    <td style={S.td}><StatusBadge status={r.registrationStatus} /></td>
                    <td style={S.td}>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button title="View" onClick={() => setViewReg(r)} style={{ width: 28, height: 28, borderRadius: 7, border: '1px solid #E2E8F0', background: '#F8FAFC', color: '#475569', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <i className="ti ti-eye" style={{ fontSize: 12 }} />
                        </button>
                        {r.registrationStatus !== 'Approved' && (
                          <button title="Approve" disabled={busyId === r._id} onClick={() => handleStatusUpdate(r._id, 'Approved')} style={{ width: 28, height: 28, borderRadius: 7, border: '1px solid #BBF7D0', background: '#F0FDF4', color: '#15803D', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <i className="ti ti-check" style={{ fontSize: 12 }} />
                          </button>
                        )}
                        {r.registrationStatus !== 'Rejected' && (
                          <button title="Reject" disabled={busyId === r._id} onClick={() => handleStatusUpdate(r._id, 'Rejected')} style={{ width: 28, height: 28, borderRadius: 7, border: '1px solid #FECACA', background: '#FEF2F2', color: '#DC2626', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <i className="ti ti-x" style={{ fontSize: 12 }} />
                          </button>
                        )}
                        <button title="Delete" disabled={busyId === r._id} onClick={() => handleDelete(r._id, r.fullName)} style={{ width: 28, height: 28, borderRadius: 7, border: '1px solid #FECACA', background: '#FEF2F2', color: '#DC2626', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <i className="ti ti-trash" style={{ fontSize: 12 }} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {meta && meta.pages > 1 && (
          <div style={{ padding: '12px 16px', borderTop: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 12, color: '#94A3B8' }}>Page {page} of {meta.pages} · {meta.total} total</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button style={{ ...S.btnGhost, padding: '6px 12px', fontSize: 12 }} disabled={page === 1} onClick={() => setPage(p => p - 1)}>‹ Prev</button>
              <button style={{ ...S.btnPri, padding: '6px 12px', fontSize: 12 }}>{page}</button>
              <button style={{ ...S.btnGhost, padding: '6px 12px', fontSize: 12 }} disabled={page >= meta.pages} onClick={() => setPage(p => p + 1)}>Next ›</button>
            </div>
          </div>
        )}
      </div>

      {/* View Modal */}
      {viewReg && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16 }} onClick={() => setViewReg(null)}>
          <div style={{ background: '#fff', borderRadius: 16, width: '100%', maxWidth: 520, boxShadow: '0 20px 60px rgba(15,23,42,0.3)', overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '18px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: '#0F172A' }}>Registration Details</h3>
              <button onClick={() => setViewReg(null)} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#64748B' }}>×</button>
            </div>
            <div style={{ padding: 20, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {[
                ['Full Name', viewReg.fullName],
                ['Email', viewReg.email],
                ['Phone', viewReg.phone],
                ['WhatsApp', viewReg.whatsapp],
                ['Workshop', viewReg.workshopName || viewReg.workshopId?.title],
                ['College', viewReg.college],
                ['Qualification', viewReg.qualification],
                ['City', viewReg.city],
                ['State', viewReg.state],
                ['Experience', viewReg.experience],
                ['LinkedIn', viewReg.linkedin],
                ['GitHub', viewReg.github],
                ['Status', viewReg.registrationStatus],
                ['Date', fmt(viewReg.registrationDate || viewReg.createdAt)],
              ].filter(([, v]) => v).map(([label, value]) => (
                <div key={label}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', marginBottom: 3 }}>{label}</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', wordBreak: 'break-all' }}>{value}</div>
                </div>
              ))}
            </div>
            <div style={{ padding: '14px 20px', borderTop: '1px solid #E2E8F0', display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              {viewReg.registrationStatus !== 'Approved' && (
                <button style={{ ...S.btnPri, background: '#15803D' }} onClick={() => { handleStatusUpdate(viewReg._id, 'Approved'); setViewReg(null); }}>Approve</button>
              )}
              {viewReg.registrationStatus !== 'Rejected' && (
                <button style={{ ...S.btnPri, background: '#DC2626' }} onClick={() => { handleStatusUpdate(viewReg._id, 'Rejected'); setViewReg(null); }}>Reject</button>
              )}
              <button style={S.btnGhost} onClick={() => setViewReg(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
