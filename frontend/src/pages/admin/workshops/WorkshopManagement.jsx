import React, { useState, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  WORKSHOPS_MOCK,
  WORKSHOP_CATEGORIES,
  WORKSHOP_MODES,
  WORKSHOP_BILLING,
  WORKSHOP_LANGUAGES,
  AI_BOOTUP_DEFAULT,
  DEFAULT_SPEAKERS,
  AI_BOOTUP_MODULE_BUILDER,
  normalizeWorkshopStatus,
  formatDateTime,
} from './workshopMockData';

// ── Shared styles ────────────────────────────────────────────────────────────
const S = {
  page:    { padding: '20px 28px', fontFamily: 'Public Sans, system-ui, sans-serif', background: '#F1F5F9', minHeight: '100vh' },
  card:    { background: '#fff', border: '1px solid #E2E8F0', borderRadius: 16, boxShadow: '0 1px 3px rgba(15,23,42,.05),0 4px 16px rgba(30,58,95,.06)' },
  input:   { width: '100%', boxSizing: 'border-box', padding: '9px 12px', borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 13, fontFamily: 'inherit', color: '#0F172A', background: '#fff', outline: 'none' },
  label:   { display: 'block', fontSize: 12, fontWeight: 700, color: '#64748B', marginBottom: 5 },
  th:      { padding: '10px 14px', fontSize: 11, fontWeight: 700, letterSpacing: '.7px', textTransform: 'uppercase', color: '#94A3B8', background: '#F8FAFC', textAlign: 'left', whiteSpace: 'nowrap' },
  td:      { padding: '11px 14px', fontSize: 13, color: '#334155', borderBottom: '1px solid #F1F5F9' },
  btnPri:  { background: '#1E3A5F', color: '#fff', border: 'none', padding: '9px 16px', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 6 },
  btnGhost:{ background: '#fff', color: '#475569', border: '1px solid #E2E8F0', padding: '9px 14px', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' },
  section: { background: '#fff', border: '1px solid #E2E8F0', borderRadius: 14, padding: 18, marginBottom: 14 },
  secTitle:{ fontSize: 14, fontWeight: 800, color: '#0F172A', margin: '0 0 14px' },
  grid2:   { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
  grid3:   { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 },
};

const TABS = ['All', 'Draft', 'Published', 'Upcoming', 'Completed', 'Archived'];

function StatusBadge({ status }) {
  const n = normalizeWorkshopStatus(status);
  const cfg = {
    completed: ['#D1FAE5','#065F46'],
    upcoming:  ['#DBEAFE','#1E40AF'],
    draft:     ['#F1F5F9','#475569'],
    cancelled: ['#FEE2E2','#991B1B'],
    published: ['#EDE9FE','#5B21B6'],
    archived:  ['#F1F5F9','#64748B'],
  };
  const [bg, fg] = cfg[n] || cfg.draft;
  return (
    <span style={{ background: bg, color: fg, padding: '3px 10px', borderRadius: 999, fontSize: 11, fontWeight: 700, textTransform: 'capitalize', whiteSpace: 'nowrap' }}>
      {status}
    </span>
  );
}

function Field({ label, required, children, hint, span }) {
  return (
    <div style={{ gridColumn: span ? `span ${span}` : undefined }}>
      {label && <label style={S.label}>{label}{required && <span style={{ color: '#EF4444', marginLeft: 3 }}>*</span>}</label>}
      {children}
      {hint && <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 4 }}>{hint}</div>}
    </div>
  );
}

// ── Create Workshop Form ─────────────────────────────────────────────────────
const defaultForm = {
  title: '', subtitle: '', description: '', category: 'Workshop',
  billing: 'Free', fee: '', mode: 'Online', date: '', time: '10:00',
  duration: 90, registrationDeadline: '', trainer: '', coTrainer: '',
  maxSeats: 100, waitingList: false, certificateEnabled: true,
  attendanceRequired: true, status: 'Draft', language: 'English',
  learningOutcomes: '', prerequisites: '',
  pdfResources: '', slidesLink: '', videosLink: '', githubLink: '', referenceLinks: '',
};

function CreateWorkshopForm({ onClose, onSave }) {
  const [form, setForm] = useState({ ...defaultForm, title: AI_BOOTUP_DEFAULT.title, subtitle: AI_BOOTUP_DEFAULT.tagline });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div style={{ padding: '20px 28px', fontFamily: 'Public Sans, system-ui, sans-serif', background: '#F1F5F9', minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#0F172A' }}>Create Workshop</h2>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748B' }}>Fill in the details to create a new workshop event.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button style={S.btnGhost} onClick={onClose}>Cancel</button>
          <button style={{ ...S.btnPri, background: '#64748B' }} onClick={() => { set('status', 'Draft'); onSave({ ...form, status: 'Draft' }); }}>
            <i className="ti ti-device-floppy" style={{ fontSize: 14 }} /> Save Draft
          </button>
          <button style={S.btnPri} onClick={() => { set('status', 'Published'); onSave({ ...form, status: 'Published' }); }}>
            <i className="ti ti-rocket" style={{ fontSize: 14 }} /> Publish
          </button>
        </div>
      </div>

      {/* General Information */}
      <div style={S.section}>
        <h3 style={S.secTitle}>General Information</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
          <Field label="Workshop Title" required>
            <input style={S.input} value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. AI Bootcamp" />
          </Field>
          <Field label="Subtitle">
            <input style={S.input} value={form.subtitle} onChange={e => set('subtitle', e.target.value)} placeholder="Short tagline" />
          </Field>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 12 }}>
          <Field label="Category" required>
            <select style={S.input} value={form.category} onChange={e => set('category', e.target.value)}>
              {WORKSHOP_CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Fee Type" required>
            <select style={S.input} value={form.billing} onChange={e => set('billing', e.target.value)}>
              {WORKSHOP_BILLING.map(b => <option key={b}>{b}</option>)}
            </select>
          </Field>
          <Field label="Fee (₹)" hint={form.billing === 'Free' ? 'Not applicable for free workshops' : ''}>
            <input style={S.input} type="number" min={0} value={form.fee} onChange={e => set('fee', e.target.value)} disabled={form.billing === 'Free'} placeholder="499" />
          </Field>
        </div>
        <Field label="Description">
          <textarea style={{ ...S.input, minHeight: 90, resize: 'vertical' }} value={form.description} onChange={e => set('description', e.target.value)} placeholder="What will participants learn?" />
        </Field>
      </div>

      {/* Schedule */}
      <div style={S.section}>
        <h3 style={S.secTitle}>Schedule</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 12 }}>
          <Field label="Mode" required>
            <select style={S.input} value={form.mode} onChange={e => set('mode', e.target.value)}>
              {WORKSHOP_MODES.map(m => <option key={m}>{m}</option>)}
            </select>
          </Field>
          <Field label="Date" required>
            <input style={S.input} type="date" value={form.date} onChange={e => set('date', e.target.value)} />
          </Field>
          <Field label="Time" required>
            <input style={S.input} type="time" value={form.time} onChange={e => set('time', e.target.value)} />
          </Field>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Field label="Duration (minutes)" required>
            <input style={S.input} type="number" min={30} max={300} value={form.duration} onChange={e => set('duration', Number(e.target.value))} />
          </Field>
          <Field label="Registration Closing Date">
            <input style={S.input} type="date" value={form.registrationDeadline} onChange={e => set('registrationDeadline', e.target.value)} />
          </Field>
        </div>
      </div>

      {/* Trainer */}
      <div style={S.section}>
        <h3 style={S.secTitle}>Trainer</h3>
        <div style={S.grid2}>
          <Field label="Assign Trainer" required>
            <select style={S.input} value={form.trainer} onChange={e => set('trainer', e.target.value)}>
              <option value="">Select trainer</option>
              {DEFAULT_SPEAKERS.map(s => <option key={s.name} value={s.name}>{s.name} — {s.designation}</option>)}
            </select>
          </Field>
          <Field label="Co-Trainer (optional)">
            <select style={S.input} value={form.coTrainer} onChange={e => set('coTrainer', e.target.value)}>
              <option value="">None</option>
              {DEFAULT_SPEAKERS.map(s => <option key={s.name} value={s.name}>{s.name}</option>)}
            </select>
          </Field>
        </div>
      </div>

      {/* Workshop Resources */}
      <div style={S.section}>
        <h3 style={S.secTitle}>Workshop Resources</h3>
        <div style={S.grid2}>
          <Field label="PDF / Handout Link">
            <input style={S.input} value={form.pdfResources} onChange={e => set('pdfResources', e.target.value)} placeholder="https://drive.google.com/..." />
          </Field>
          <Field label="Slides Link">
            <input style={S.input} value={form.slidesLink} onChange={e => set('slidesLink', e.target.value)} placeholder="https://slides.google.com/..." />
          </Field>
          <Field label="Videos Link">
            <input style={S.input} value={form.videosLink} onChange={e => set('videosLink', e.target.value)} placeholder="https://youtube.com/..." />
          </Field>
          <Field label="GitHub Repository">
            <input style={S.input} value={form.githubLink} onChange={e => set('githubLink', e.target.value)} placeholder="https://github.com/..." />
          </Field>
        </div>
        <div style={{ marginTop: 12 }}>
          <Field label="Reference Links (comma separated)">
            <input style={S.input} value={form.referenceLinks} onChange={e => set('referenceLinks', e.target.value)} placeholder="https://..." />
          </Field>
        </div>
      </div>

      {/* Workshop Settings */}
      <div style={S.section}>
        <h3 style={S.secTitle}>Workshop Settings</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 14 }}>
          <Field label="Maximum Seats" required>
            <input style={S.input} type="number" min={1} value={form.maxSeats} onChange={e => set('maxSeats', Number(e.target.value))} />
          </Field>
          <Field label="Language">
            <select style={S.input} value={form.language} onChange={e => set('language', e.target.value)}>
              {WORKSHOP_LANGUAGES.map(l => <option key={l}>{l}</option>)}
            </select>
          </Field>
          <Field label="Status">
            <select style={S.input} value={form.status} onChange={e => set('status', e.target.value)}>
              <option>Draft</option>
              <option>Published</option>
              <option>Archived</option>
            </select>
          </Field>
        </div>
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
          {[
            { key: 'waitingList',        label: 'Enable Waiting List' },
            { key: 'certificateEnabled', label: 'Issue Certificate' },
            { key: 'attendanceRequired', label: 'Attendance Required' },
          ].map(({ key, label }) => (
            <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, fontWeight: 600, color: '#334155' }}>
              <input type="checkbox" checked={form[key]} onChange={e => set(key, e.target.checked)} style={{ width: 15, height: 15 }} />
              {label}
            </label>
          ))}
        </div>
      </div>

      {/* Bottom actions */}
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', paddingBottom: 20 }}>
        <button style={S.btnGhost} onClick={onClose}>Cancel</button>
        <button style={{ ...S.btnPri, background: '#64748B' }} onClick={() => onSave({ ...form, status: 'Draft' })}>
          <i className="ti ti-device-floppy" style={{ fontSize: 14 }} /> Save Draft
        </button>
        <button style={{ ...S.btnPri, background: '#1E3A5F' }} onClick={() => onSave({ ...form, status: 'Published' })}>
          <i className="ti ti-rocket" style={{ fontSize: 14 }} /> Publish
        </button>
      </div>
    </div>
  );
}

// ── Workshop Management (main list view) ─────────────────────────────────────
export default function WorkshopManagement() {
  const navigate  = useNavigate();
  const location  = useLocation();

  const isCreate  = location.pathname.endsWith('/create');
  const [showCreate, setShowCreate] = useState(isCreate);

  const [activeTab, setActiveTab] = useState('All');
  const [search,    setSearch]    = useState('');
  const [fCategory, setFCategory] = useState('all');
  const [fMode,     setFMode]     = useState('all');
  const [fBilling,  setFBilling]  = useState('all');
  const [fTrainer,  setFTrainer]  = useState('all');

  const trainers = [...new Set(WORKSHOPS_MOCK.map(w => w.trainer))];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return WORKSHOPS_MOCK.filter(w => {
      const n = normalizeWorkshopStatus(w.status);
      const tabMatch =
        activeTab === 'All'       ? true :
        activeTab === 'Draft'     ? n === 'draft' :
        activeTab === 'Published' ? w.status === 'Published' :
        activeTab === 'Upcoming'  ? n === 'upcoming' :
        activeTab === 'Completed' ? n === 'completed' :
        activeTab === 'Archived'  ? n === 'archived' : true;

      return tabMatch &&
        (!q || w.name.toLowerCase().includes(q) || w.trainer.toLowerCase().includes(q)) &&
        (fCategory === 'all' || w.category === fCategory) &&
        (fMode     === 'all' || w.mode     === fMode) &&
        (fBilling  === 'all' || w.billing  === fBilling) &&
        (fTrainer  === 'all' || w.trainer  === fTrainer);
    });
  }, [activeTab, search, fCategory, fMode, fBilling, fTrainer]);

  const tabCounts = useMemo(() => {
    const counts = {};
    TABS.forEach(t => {
      counts[t] = t === 'All' ? WORKSHOPS_MOCK.length :
        WORKSHOPS_MOCK.filter(w => {
          const n = normalizeWorkshopStatus(w.status);
          if (t === 'Draft')     return n === 'draft';
          if (t === 'Published') return w.status === 'Published';
          if (t === 'Upcoming')  return n === 'upcoming';
          if (t === 'Completed') return n === 'completed';
          if (t === 'Archived')  return n === 'archived';
          return false;
        }).length;
    });
    return counts;
  }, []);

  if (showCreate) {
    return (
      <CreateWorkshopForm
        onClose={() => setShowCreate(false)}
        onSave={(data) => {
          // UI-only: would dispatch to API
          console.log('[Workshop] Save:', data);
          setShowCreate(false);
        }}
      />
    );
  }

  return (
    <div style={S.page}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 18, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#0F172A' }}>Workshop Management</h2>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748B' }}>Create, publish, and manage all workshop events.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button style={S.btnGhost} onClick={() => {}}>
            <i className="ti ti-download" style={{ fontSize: 13, marginRight: 4 }} /> Export
          </button>
          <button style={S.btnPri} onClick={() => setShowCreate(true)}>
            <i className="ti ti-plus" style={{ fontSize: 14 }} /> Create Workshop
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 16, background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, padding: 4, width: 'fit-content' }}>
        {TABS.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} style={{
            padding: '7px 14px', borderRadius: 9, border: 'none', cursor: 'pointer',
            fontSize: 13, fontWeight: 700, fontFamily: 'inherit',
            background: activeTab === tab ? '#1E3A5F' : 'transparent',
            color: activeTab === tab ? '#fff' : '#64748B',
            transition: 'all 0.15s',
          }}>
            {tab}
            {tabCounts[tab] > 0 && (
              <span style={{ marginLeft: 6, fontSize: 11, background: activeTab === tab ? 'rgba(255,255,255,0.2)' : '#F1F5F9', color: activeTab === tab ? '#fff' : '#64748B', padding: '1px 6px', borderRadius: 999 }}>
                {tabCounts[tab]}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr', gap: 10, marginBottom: 16 }}>
        <div style={{ position: 'relative' }}>
          <i className="ti ti-search" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8', fontSize: 14 }} />
          <input style={{ ...S.input, paddingLeft: 32 }} value={search} onChange={e => setSearch(e.target.value)} placeholder="Search workshop or trainer…" />
        </div>
        <select style={S.input} value={fCategory} onChange={e => setFCategory(e.target.value)}>
          <option value="all">Category: All</option>
          {WORKSHOP_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select style={S.input} value={fTrainer} onChange={e => setFTrainer(e.target.value)}>
          <option value="all">Trainer: All</option>
          {trainers.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <select style={S.input} value={fMode} onChange={e => setFMode(e.target.value)}>
          <option value="all">Mode: All</option>
          {WORKSHOP_MODES.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
        <select style={S.input} value={fBilling} onChange={e => setFBilling(e.target.value)}>
          <option value="all">Fee: All</option>
          {WORKSHOP_BILLING.map(b => <option key={b} value={b}>{b}</option>)}
        </select>
      </div>

      {/* Table */}
      <div style={{ ...S.card, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 1000 }}>
            <thead>
              <tr>
                {['Workshop Name','Category','Trainer','Date','Time','Mode','Seats','Registrations','Status','Actions'].map(h => (
                  <th key={h} style={S.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={10} style={{ ...S.td, textAlign: 'center', padding: 40, color: '#94A3B8' }}>No workshops match your filters.</td></tr>
              ) : filtered.map((w, i) => (
                <tr key={w.id} style={{ background: i % 2 ? '#FAFAFA' : '#fff' }}>
                  <td style={S.td}>
                    <div style={{ fontWeight: 700, color: '#0F172A' }}>{w.name}</div>
                    <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>{w.billing === 'Paid' ? `₹${w.fee || 499}` : 'Free'}</div>
                  </td>
                  <td style={S.td}>{w.category}</td>
                  <td style={S.td}>{w.trainer}</td>
                  <td style={S.td}>{formatDateTime(w.date)}</td>
                  <td style={S.td}>{w.time}</td>
                  <td style={S.td}>
                    <span style={{ background: w.mode === 'Online' ? '#EFF6FF' : w.mode === 'Offline' ? '#F0FDF4' : '#FFF7ED', color: w.mode === 'Online' ? '#1D4ED8' : w.mode === 'Offline' ? '#15803D' : '#C2410C', padding: '2px 8px', borderRadius: 999, fontSize: 11, fontWeight: 700 }}>
                      {w.mode}
                    </span>
                  </td>
                  <td style={S.td}>{w.registeredStudents}/{w.seats}</td>
                  <td style={S.td}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <div style={{ flex: 1, height: 5, background: '#F1F5F9', borderRadius: 3, minWidth: 50 }}>
                        <div style={{ width: `${Math.round((w.registeredStudents / w.seats) * 100)}%`, height: '100%', background: '#3B82F6', borderRadius: 3 }} />
                      </div>
                      <span style={{ fontSize: 11, color: '#64748B' }}>{Math.round((w.registeredStudents / w.seats) * 100)}%</span>
                    </div>
                  </td>
                  <td style={S.td}><StatusBadge status={w.status} /></td>
                  <td style={S.td}>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {[
                        { icon: 'eye',        title: 'View',      action: () => {} },
                        { icon: 'pencil',     title: 'Edit',      action: () => setShowCreate(true) },
                        { icon: 'copy',       title: 'Duplicate', action: () => {} },
                        { icon: 'rocket',     title: 'Publish',   action: () => {} },
                        { icon: 'archive',    title: 'Archive',   action: () => {} },
                        { icon: 'trash',      title: 'Delete',    action: () => {}, danger: true },
                      ].map(btn => (
                        <button key={btn.title} title={btn.title} onClick={btn.action} style={{
                          width: 28, height: 28, borderRadius: 7, border: `1px solid ${btn.danger ? '#FECACA' : '#E2E8F0'}`,
                          background: btn.danger ? '#FEF2F2' : '#F8FAFC',
                          color: btn.danger ? '#DC2626' : '#475569',
                          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                          <i className={`ti ti-${btn.icon}`} style={{ fontSize: 12 }} />
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Footer */}
        <div style={{ padding: '12px 16px', borderTop: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 12, color: '#94A3B8', fontWeight: 600 }}>Showing {filtered.length} of {WORKSHOPS_MOCK.length} workshops</span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button style={{ ...S.btnGhost, padding: '6px 12px', fontSize: 12 }}>‹ Prev</button>
            <button style={{ ...S.btnPri, padding: '6px 12px', fontSize: 12 }}>1</button>
            <button style={{ ...S.btnGhost, padding: '6px 12px', fontSize: 12 }}>Next ›</button>
          </div>
        </div>
      </div>
    </div>
  );
}
