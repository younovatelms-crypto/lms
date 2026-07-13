import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchWorkshopBatches,
  fetchWorkshopBatchById,
  selectWsBatches,
  selectWsBatchesMeta,
  selectWsBatchesStatus,
  selectWsBatchesError,
  selectSelectedBatch,
  selectSelectedBatchStatus,
} from '../../../features/workshops/workshopSlice';

const S = {
  page: { padding: '20px 28px', fontFamily: 'Public Sans, system-ui, sans-serif', background: '#F1F5F9', minHeight: '100vh' },
  card: { background: '#fff', border: '1px solid #E2E8F0', borderRadius: 16, boxShadow: '0 1px 3px rgba(15,23,42,.05),0 4px 16px rgba(30,58,95,.06)' },
  input: { width: '100%', boxSizing: 'border-box', padding: '9px 12px', borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 13, fontFamily: 'inherit', color: '#0F172A', background: '#fff', outline: 'none' },
  th: { padding: '10px 14px', fontSize: 11, fontWeight: 700, letterSpacing: '.7px', textTransform: 'uppercase', color: '#94A3B8', background: '#F8FAFC', textAlign: 'left', whiteSpace: 'nowrap' },
  td: { padding: '11px 14px', fontSize: 13, color: '#334155', borderBottom: '1px solid #F1F5F9' },
  btnPri: { background: '#1E3A5F', color: '#fff', border: 'none', padding: '9px 16px', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' },
  btnGhost: { background: '#fff', color: '#475569', border: '1px solid #E2E8F0', padding: '9px 14px', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' },
  btnSmall: { width: 32, height: 32, borderRadius: 8, border: '1px solid #E2E8F0', background: '#F8FAFC', color: '#475569', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' },
};

function fmtDate(d) {
  try { return new Date(d).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: '2-digit' }); }
  catch { return '—'; }
}

function fmtTime(s) {
  if (!s) return '—';
  return String(s);
}

function StatusPill({ status }) {
  const cfg = {
    Active: ['#DBEAFE', '#1E40AF'],
    Completed: ['#D1FAE5', '#065F46'],
    Cancelled: ['#F1F5F9', '#475569'],
  };
  const [bg, fg] = cfg[status] || ['#DBEAFE', '#1E40AF'];
  return <span style={{ background: bg, color: fg, padding: '3px 10px', borderRadius: 999, fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap' }}>{status}</span>;
}

export default function WorkshopBatchesAdmin() {
  const dispatch = useDispatch();
  const batches = useSelector(selectWsBatches);
  const meta = useSelector(selectWsBatchesMeta);
  const status = useSelector(selectWsBatchesStatus);
  const error = useSelector(state => state.workshops?.batchesError);

  const selectedBatch = useSelector(selectSelectedBatch);
  const selectedStatus = useSelector(selectSelectedBatchStatus);

  const [page, setPage] = useState(1);
  const [viewId, setViewId] = useState(null);

  useEffect(() => {
    dispatch(fetchWorkshopBatches({ page, limit: 50 }));
  }, [dispatch, page]);

  useEffect(() => {
    if (viewId) dispatch(fetchWorkshopBatchById(viewId));
  }, [dispatch, viewId]);

  const traineeCount = (b) => (b.registrationIds?.length ?? 0);

  const modal = useMemo(() => {
    if (!viewId) return null;
    return (
      <div
        style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16 }}
        onClick={() => setViewId(null)}
      >
        <div
          style={{ background: '#fff', borderRadius: 16, width: '100%', maxWidth: 980, boxShadow: '0 20px 60px rgba(15,23,42,0.3)', overflow: 'hidden' }}
          onClick={(e) => e.stopPropagation()}
        >
          <div style={{ padding: '18px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: '#0F172A' }}>Workshop Batch Details</h3>
              <div style={{ marginTop: 4, fontSize: 12.5, color: '#64748B', fontWeight: 700 }}>{selectedBatch?.batchName || ''}</div>
            </div>
            <button onClick={() => setViewId(null)} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#64748B' }}>×</button>
          </div>

          <div style={{ padding: 20, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#94A3B8', textTransform: 'uppercase', marginBottom: 4 }}>Batch Code</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>{selectedBatch?.batchCode || '—'}</div>
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#94A3B8', textTransform: 'uppercase', marginBottom: 4 }}>Workshop</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>{selectedBatch?.workshopId?.title || '—'}</div>
            </div>

            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#94A3B8', textTransform: 'uppercase', marginBottom: 4 }}>Trainer</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>{selectedBatch?.trainer || '—'}</div>
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#94A3B8', textTransform: 'uppercase', marginBottom: 4 }}>Capacity</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>{selectedBatch?.capacity ?? '—'}</div>
            </div>

            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#94A3B8', textTransform: 'uppercase', marginBottom: 4 }}>Start Date</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>{fmtDate(selectedBatch?.startDate) || '—'}</div>
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#94A3B8', textTransform: 'uppercase', marginBottom: 4 }}>End Date</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>{selectedBatch?.endDate ? fmtDate(selectedBatch?.endDate) : '—'}</div>
            </div>

            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#94A3B8', textTransform: 'uppercase', marginBottom: 4 }}>Start Time</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>{fmtTime(selectedBatch?.startTime)}</div>
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#94A3B8', textTransform: 'uppercase', marginBottom: 4 }}>End Time</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>{fmtTime(selectedBatch?.endTime)}</div>
            </div>

            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#94A3B8', textTransform: 'uppercase', marginBottom: 4 }}>Mode</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>{selectedBatch?.mode || '—'}</div>
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#94A3B8', textTransform: 'uppercase', marginBottom: 4 }}>Status</div>
              <div style={{ marginTop: 6 }}><StatusPill status={selectedBatch?.status || '—'} /></div>
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#94A3B8', textTransform: 'uppercase', marginBottom: 4 }}>Notes</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', whiteSpace: 'pre-wrap' }}>{selectedBatch?.notes || '—'}</div>
            </div>
          </div>

          <div style={{ padding: '0 20px 20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 6, marginBottom: 10 }}>
              <div style={{ fontSize: 14, fontWeight: 900, color: '#0F172A' }}>Assigned Trainees ({selectedBatch?.registrationIds?.length || 0})</div>
            </div>

            {selectedStatus === 'loading' ? (
              <div style={{ padding: 24, color: '#94A3B8', fontWeight: 700 }}>Loading trainees...</div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 920 }}>
                  <thead>
                    <tr>
                      {['Full Name','Email','Phone','WhatsApp','College','Qualification','City','State','Registration Status'].map(h => (
                        <th key={h} style={S.th}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(selectedBatch?.registrationIds || []).length === 0 ? (
                      <tr>
                        <td colSpan={9} style={{ ...S.td, textAlign: 'center', padding: 40, color: '#94A3B8' }}>No trainees assigned.</td>
                      </tr>
                    ) : (
                      selectedBatch.registrationIds.map((r, idx) => (
                        <tr key={r._id || idx} style={{ background: idx % 2 ? '#FAFAFA' : '#fff' }}>
                          <td style={S.td}><div style={{ fontWeight: 800, color: '#0F172A' }}>{r.fullName}</div></td>
                          <td style={S.td}>{r.email}</td>
                          <td style={S.td}>{r.phone}</td>
                          <td style={S.td}>{r.whatsapp}</td>
                          <td style={S.td}>{r.college}</td>
                          <td style={S.td}>{r.qualification}</td>
                          <td style={S.td}>{r.city}</td>
                          <td style={S.td}>{r.state}</td>
                          <td style={S.td}><StatusPill status={r.registrationStatus} /></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }, [selectedBatch, selectedStatus, viewId]);

  return (
    <div style={S.page}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 18, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#0F172A' }}>Workshop Batches</h2>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748B' }}>Create batches from approved workshop registrations.</p>
        </div>
        <button style={S.btnGhost} onClick={() => dispatch(fetchWorkshopBatches({ page, limit: 50 }))}>↻ Refresh</button>
      </div>

      <div style={S.card}>
        {status === 'loading' ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#94A3B8', fontWeight: 700 }}>Loading batches...</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 1100 }}>
              <thead>
                <tr>
                  {['Batch Name','Batch Code','Workshop Name','Trainer','Trainee Count','Capacity','Start Date','Mode','Status','Actions'].map(h => (
                    <th key={h} style={S.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {batches.length === 0 ? (
                  <tr>
                    <td colSpan={10} style={{ ...S.td, textAlign: 'center', padding: 40, color: '#94A3B8' }}>No batches found.</td>
                  </tr>
                ) : (
                  batches.map((b, idx) => (
                    <tr key={b._id} style={{ background: idx % 2 ? '#FAFAFA' : '#fff' }}>
                      <td style={S.td}>
                        <div style={{ fontWeight: 900, color: '#0F172A' }}>{b.batchName}</div>
                      </td>
                      <td style={S.td}>{b.batchCode}</td>
                      <td style={S.td}>{b.workshopId?.title || '—'}</td>
                      <td style={S.td}>{b.trainer || '—'}</td>
                      <td style={S.td}>{traineeCount(b)}</td>
                      <td style={S.td}>{b.capacity ?? '—'}</td>
                      <td style={S.td}>{fmtDate(b.startDate)}</td>
                      <td style={S.td}>{b.mode || '—'}</td>
                      <td style={S.td}><StatusPill status={b.status || '—'} /></td>
                      <td style={S.td}>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button style={S.btnSmall} title="View Batch" onClick={() => setViewId(b._id)}>
                            <i className="ti ti-eye" style={{ fontSize: 13 }} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {meta?.pages > 1 && (
        <div style={{ padding: '12px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <span style={{ fontSize: 12, color: '#94A3B8', fontWeight: 700 }}>Page {page} of {meta.pages || 1}</span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button style={{ ...S.btnGhost, padding: '6px 12px', fontSize: 12 }} disabled={page <= 1} onClick={() => setPage(p => p - 1)}>‹ Prev</button>
            <button style={{ ...S.btnGhost, padding: '6px 12px', fontSize: 12 }} disabled={page >= meta.pages} onClick={() => setPage(p => p + 1)}>Next ›</button>
          </div>
        </div>
      )}
    </div>
  );
}

