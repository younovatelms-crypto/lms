import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchWorkshopById,
  registerForWorkshop,
  selectCurrentWorkshop,
  selectCurrentStatus,
  selectSubmitStatus,
  selectSubmitError,
} from '../../features/workshops/workshopSlice';

const inputStyle = {
  borderRadius: 12,
  border: '1.5px solid #E2E8F0',
  padding: '12px 14px',
  outline: 'none',
  background: '#FFFFFF',
  color: '#0F172A',
  fontWeight: 700,
  width: '100%',
  boxSizing: 'border-box',
  fontSize: 14,
};

const Field = ({ label, required, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
    <label style={{ fontSize: 13, fontWeight: 900, color: '#475569' }}>
      {label}{required && <span style={{ color: '#EF4444', marginLeft: 3 }}>*</span>}
    </label>
    {children}
  </div>
);

const INITIAL_FORM = {
  fullName: '', email: '', phone: '', whatsapp: '',
  college: '', qualification: '', city: '', state: '',
  experience: '', linkedin: '', github: '',
  acceptTerms: false,
};

export default function WorkshopRegister() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const workshopId = params.get('workshopId');

  const workshop = useSelector(selectCurrentWorkshop);
  const workshopStatus = useSelector(selectCurrentStatus);
  const submitStatus = useSelector(selectSubmitStatus);
  const submitError = useSelector(selectSubmitError);

  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (workshopId) dispatch(fetchWorkshopById(workshopId));
  }, [workshopId, dispatch]);

  const set = (k, v) => {
    setForm((p) => ({ ...p, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = 'Full name is required';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Valid email is required';
    if (!form.phone.trim()) e.phone = 'Phone number is required';
    if (!form.acceptTerms) e.acceptTerms = 'You must accept the terms';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async () => {
    if (!validate()) return;
    const result = await dispatch(registerForWorkshop({
      workshopId,
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      whatsapp: form.whatsapp.trim() || form.phone.trim(),
      college: form.college.trim(),
      qualification: form.qualification.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      experience: form.experience.trim(),
      linkedin: form.linkedin.trim(),
      github: form.github.trim(),
    }));

    if (registerForWorkshop.fulfilled.match(result)) {
      setSuccessMsg('Registration successful! You will receive a confirmation shortly.');
      setTimeout(() => navigate('/workshops'), 3000);
    }
  };

  if (!workshopId) {
    return (
      <div style={{ maxWidth: 800, margin: '80px auto', padding: '0 24px', textAlign: 'center', color: '#475569' }}>
        No workshop selected.{' '}
        <button onClick={() => navigate('/workshops')} style={{ background: 'none', border: 'none', color: '#2563EB', cursor: 'pointer', fontWeight: 700 }}>
          Browse Workshops
        </button>
      </div>
    );
  }

  if (workshopStatus === 'loading') {
    return <div style={{ maxWidth: 800, margin: '80px auto', padding: '0 24px', textAlign: 'center', color: '#475569' }}>Loading workshop...</div>;
  }

  return (
    <div style={{ background: '#F8FAFC', minHeight: '100vh' }}>
      <div style={{ maxWidth: 860, margin: '0 auto', padding: '64px 24px 80px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', alignItems: 'center', marginBottom: 28 }}>
          <div>
            <h1 style={{ fontSize: 36, fontWeight: 900, color: '#0F172A', lineHeight: 1.05, margin: 0 }}>Workshop Registration</h1>
            {workshop && (
              <p style={{ marginTop: 8, color: '#475569', fontWeight: 700, lineHeight: 1.8 }}>
                {workshop.title}
                {(workshop.date || workshop.startDate) && ` • ${new Date(workshop.date || workshop.startDate).toLocaleDateString()}`}
              </p>
            )}
          </div>
          <button
            onClick={() => navigate('/workshops')}
            style={{ padding: '10px 14px', borderRadius: 12, border: '1.5px solid #E2E8F0', background: 'transparent', color: '#475569', fontWeight: 900, cursor: 'pointer' }}
          >
            Back
          </button>
        </div>

        {successMsg ? (
          <div style={{ padding: 24, borderRadius: 18, background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.3)', color: '#10B981', fontWeight: 700, fontSize: 16, textAlign: 'center' }}>
            ✓ {successMsg}
          </div>
        ) : (
          <div style={{ borderRadius: 20, background: '#FFFFFF', border: '1px solid #E2E8F0', padding: 24 }}>
            <div style={{ fontSize: 16, fontWeight: 900, color: '#0F172A', marginBottom: 20 }}>Personal Details</div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 14 }}>
              <Field label="Full Name" required>
                <input style={{ ...inputStyle, border: `1.5px solid ${errors.fullName ? '#EF4444' : '#E2E8F0'}` }} value={form.fullName} onChange={(e) => set('fullName', e.target.value)} placeholder="Full Name" />
                {errors.fullName && <span style={{ color: '#EF4444', fontSize: 12 }}>{errors.fullName}</span>}
              </Field>
              <Field label="Email" required>
                <input style={{ ...inputStyle, border: `1.5px solid ${errors.email ? '#EF4444' : '#E2E8F0'}` }} value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="Email" type="email" />
                {errors.email && <span style={{ color: '#EF4444', fontSize: 12 }}>{errors.email}</span>}
              </Field>
              <Field label="Phone" required>
                <input style={{ ...inputStyle, border: `1.5px solid ${errors.phone ? '#EF4444' : '#E2E8F0'}` }} value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="Phone Number" />
                {errors.phone && <span style={{ color: '#EF4444', fontSize: 12 }}>{errors.phone}</span>}
              </Field>
              <Field label="WhatsApp Number">
                <input style={inputStyle} value={form.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} placeholder="WhatsApp (leave blank to use phone)" />
              </Field>
              <Field label="College / Institution">
                <input style={inputStyle} value={form.college} onChange={(e) => set('college', e.target.value)} placeholder="College or Organization" />
              </Field>
              <Field label="Qualification">
                <input style={inputStyle} value={form.qualification} onChange={(e) => set('qualification', e.target.value)} placeholder="e.g. B.Tech, MBA" />
              </Field>
              <Field label="City">
                <input style={inputStyle} value={form.city} onChange={(e) => set('city', e.target.value)} placeholder="City" />
              </Field>
              <Field label="State">
                <input style={inputStyle} value={form.state} onChange={(e) => set('state', e.target.value)} placeholder="State" />
              </Field>
              <Field label="Experience (Optional)">
                <input style={inputStyle} value={form.experience} onChange={(e) => set('experience', e.target.value)} placeholder="e.g. 2 years in software" />
              </Field>
              <Field label="LinkedIn (Optional)">
                <input style={inputStyle} value={form.linkedin} onChange={(e) => set('linkedin', e.target.value)} placeholder="https://linkedin.com/in/..." />
              </Field>
              <div style={{ gridColumn: '1 / -1' }}>
                <Field label="GitHub (Optional)">
                  <input style={inputStyle} value={form.github} onChange={(e) => set('github', e.target.value)} placeholder="https://github.com/..." />
                </Field>
              </div>
            </div>

            <div style={{ marginTop: 20 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                <input type="checkbox" checked={form.acceptTerms} onChange={(e) => set('acceptTerms', e.target.checked)} style={{ width: 16, height: 16 }} />
                <span style={{ fontWeight: 800, color: '#475569', fontSize: 13 }}>I agree to the Terms and Privacy Policy</span>
              </label>
              {errors.acceptTerms && <div style={{ color: '#EF4444', fontSize: 12, marginTop: 4 }}>{errors.acceptTerms}</div>}
            </div>

            {submitError && (
              <div style={{ marginTop: 14, padding: '12px 16px', borderRadius: 10, background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', color: '#EF4444', fontWeight: 700, fontSize: 13 }}>
                {submitError}
              </div>
            )}

            <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end' }}>
              <button
                onClick={submit}
                disabled={submitStatus === 'loading'}
                style={{
                  padding: '13px 28px', borderRadius: 12, border: 'none',
                  background: submitStatus === 'loading' ? '#475569' : 'linear-gradient(135deg, #1E3A8A, #2563EB)',
                  color: '#fff', fontWeight: 900, cursor: submitStatus === 'loading' ? 'not-allowed' : 'pointer',
                  fontSize: 15, boxShadow: '0 4px 16px rgba(37,99,235,0.35)',
                }}
              >
                {submitStatus === 'loading' ? 'Submitting...' : 'Submit Registration'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
