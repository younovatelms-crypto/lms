import React, { useMemo, useState } from 'react';
import { WORKSHOPS_MOCK, normalizeWorkshopStatus } from './workshopMockData';
import WorkshopPagination from './_components/WorkshopPagination';
import WorkshopSearch from './_components/WorkshopSearch';
import WorkshopStatusBadge from './_components/WorkshopStatusBadge';
import { tableCard, th, td, emptyCell, btnGhost } from './_components/workshopDesignTokens';

function formatDate(d) {
  const dt = d instanceof Date ? d : new Date(d);
  if (Number.isNaN(dt.getTime())) return '—';
  return dt.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
}

export default function WorkshopManagementCompleted() {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return WORKSHOPS_MOCK.filter((w) => normalizeWorkshopStatus(w.status) === 'completed')
      .filter((w) => {
        if (!needle) return true;
        return (w.name || '').toLowerCase().includes(needle) || (w.trainer || '').toLowerCase().includes(needle);
      })
      .map((w, idx) => {
        const attendancePct = 55 + idx * 8; // mock
        const feedbackCount = 20 + idx * 3;
        const certCount = Math.max(0, Math.floor((attendancePct / 100) * (w.registeredStudents || 0) * 0.8));
        const leadConversion = 8 + idx * 4;
        return {
          ...w,
          attendancePct: Math.min(100, attendancePct),
          feedbackCount,
          certCount,
          leadConversion,
        };
      });
  }, [q]);

  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);

  const pageItems = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return rows.slice(start, start + pageSize);
  }, [rows, safePage, pageSize]);

  const onAction = async (id, action) => {
    // eslint-disable-next-line no-console
    console.log(`[Workshop Completed UI] ${action} workshop`, id);
  };

  return (
    <div style={page}>
      <div style={header}>
        <div>
          <h2 style={title}>Completed Workshops</h2>
          <p style={sub}>Attendance, feedback and certificates statistics (mock UI).</p>
        </div>
        <button
          type="button"
          style={btnGhost}
          onClick={() => {
            setQ('');
            setPage(1);
          }}
        >
          Reset
        </button>
      </div>

      <div style={filterRow}>
        <div>
          <WorkshopSearch value={q} onChange={setQ} placeholder="🔎 Search workshop name or trainer…" />
        </div>
        <div style={{ ...btnGhost, textAlign: 'center', padding: '10px 14px', borderRadius: 10, cursor: 'default' }}>
          Found: {total}
        </div>
      </div>

      <div style={tableCard}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 1060 }}>
            <thead>
              <tr style={{ background: '#f8fafc', color: '#657691' }}>
                <th style={th}>Workshop Name</th>
                <th style={th}>Date</th>
                <th style={th}>Attendance %</th>
                <th style={th}>Feedback</th>
                <th style={th}>Certificates Generated</th>
                <th style={th}>Lead Conversion</th>
                <th style={th}>Status</th>
                <th style={{ ...th, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.length === 0 ? (
                <tr>
                  <td colSpan={8} style={emptyCell}>
                    No completed workshops match your search.
                  </td>
                </tr>
              ) : (
                pageItems.map((w, idx) => (
                  <tr key={w.id} style={{ background: idx % 2 ? '#f8fafc' : '#fff', borderBottom: '1px solid #dbe3ed' }}>
                    <td style={td}>
                      <div style={{ fontWeight: 950, color: '#172033' }}>{w.name}</div>
                      <div style={{ fontSize: 12.5, color: '#94A3B8', fontWeight: 750, marginTop: 4 }}>Trainer: {w.trainer}</div>
                    </td>
                    <td style={td}>{formatDate(w.date)}</td>
                    <td style={td}>
                      <div style={{ fontWeight: 950, color: '#0F172A' }}>{w.attendancePct}%</div>
                    </td>
                    <td style={td}>
                      <div style={{ fontWeight: 950, color: '#0F172A' }}>{w.feedbackCount}</div>
                      <div style={{ fontSize: 12.5, color: '#94A3B8', fontWeight: 750, marginTop: 4 }}>Ratings submitted</div>
                    </td>
                    <td style={td}>
                      <div style={{ fontWeight: 950, color: '#0F172A' }}>{w.certCount}</div>
                    </td>
                    <td style={td}>
                      <div style={{ fontWeight: 950, color: '#0F172A' }}>{w.leadConversion}</div>
                    </td>
                    <td style={td}>
                      <WorkshopStatusBadge status={w.status} />
                    </td>
                    <td style={{ ...td, textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                        <button type="button" style={actBtn('#E2E8F0', '#0F172A')} onClick={() => onAction(w.id, 'view_report')}>
                          📊 View Report
                        </button>
                        <button type="button" style={actBtn('#F8FAFC', '#41506a')} onClick={() => onAction(w.id, 'duplicate')}>
                          ⧉ Duplicate
                        </button>
                        <button type="button" style={actBtn('#FEF3C7', '#B45309')} onClick={() => onAction(w.id, 'archive')}>
                          📦 Archive
                        </button>
                        <button type="button" style={actBtn('#EEF2FF', '#6366F1')} onClick={() => onAction(w.id, 'export')}>
                          ⤓ Export
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <WorkshopPagination
        total={total}
        page={safePage}
        totalPages={totalPages}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={(n) => {
          setPageSize(n);
          setPage(1);
        }}
      />
    </div>
  );
}

function actBtn(bg = '#E2E8F0', color = '#0F172A', danger = false) {
  return {
    padding: '7px 10px',
    borderRadius: 8,
    border: `1px solid ${bg}`,
    background: bg,
    color: danger ? '#DC2626' : color,
    cursor: 'pointer',
    fontWeight: 900,
    fontSize: 12.5,
    fontFamily: 'inherit',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
  };
}

const page = { padding: '28px 24px', fontFamily: 'Public Sans, system-ui, sans-serif', background: '#f1f5f9', minHeight: '100vh' };
const header = { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap', marginBottom: 14 };
const title = { fontSize: 22, fontWeight: 950, margin: 0, color: '#172033' };
const sub = { margin: '6px 0 0', color: '#657691', fontWeight: 650, fontSize: 13 };
const filterRow = { display: 'grid', gridTemplateColumns: '2fr 0.9fr', gap: 10, alignItems: 'center', marginBottom: 14 };

