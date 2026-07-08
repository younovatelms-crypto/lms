import React, { useMemo, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';

const StepShell = ({ step, title, children }) => {
  return (
    <div
      style={{
        background: 'rgba(255,255,255,0.82)',
        border: '1px solid rgba(219,227,237,0.9)',
        borderRadius: 20,
        boxShadow: '0 20px 70px rgba(31,61,99,0.08)',
        padding: 18,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 900, color: '#536987', textTransform: 'uppercase', letterSpacing: 0.6 }}>
            Step {step}
          </div>
          <div style={{ marginTop: 6, fontSize: 22, fontWeight: 900, color: '#1f3d63' }}>{title}</div>
        </div>
      </div>
      <div style={{ marginTop: 16 }}>{children}</div>
    </div>
  );
};

const Field = ({ label, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
    <label style={{ fontSize: 13, fontWeight: 900, color: '#536987' }}>{label}</label>
    {children}
  </div>
);

export default function WorkshopRegister() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const workshopId = params.get('workshopId') || '1';

  const [step, setStep] = useState(1);

  const [form, setForm] = useState({
    // Step 1
    fullName: '',
    email: '',
    phone: '',
    whatsapp: '',
    college: '',
    qualification: '',
    city: '',
    state: '',
    // Step 2
    batch: '',
    couponCode: '',
    paymentType: 'free',
    // Step 3
    currentStatus: 'student',
    skills: '',
    careerGoal: '',
    interestedProgram: 'YIEP',
    // Step 4
    acceptTerms: false,
    acceptPrivacy: false,
  });

  const workshop = useMemo(() => {
    return {
      id: workshopId,
      name: 'Intro to Machine Learning',
      trainer: 'Dr. A. Rahman',
      date: '2026-07-20',
      time: '10:00 AM',
      duration: '90 Minutes',
      mode: 'Live Online',
      seats: 45,
      isPaid: false,
      certificate: true,
    };
  }, [workshopId]);

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const next = () => setStep((s) => Math.min(4, s + 1));
  const prev = () => setStep((s) => Math.max(1, s - 1));

  const submit = async () => {
    // PROTOTYPE: integrate with existing backend workshop registration APIs next.
    // For now we show success page.
    const regNo = `YVA-${Math.random().toString(16).slice(2, 8).toUpperCase()}`;
    navigate(`/workshop/register/success?regNo=${encodeURIComponent(regNo)}&workshopId=${encodeURIComponent(workshopId)}`);
  };

  const inputStyle = {
    borderRadius: 12,
    border: '1.5px solid rgba(219,227,237,0.9)',
    padding: '12px 14px',
    outline: 'none',
    background: '#fff',
    color: '#1f3d63',
    fontWeight: 700,
  };

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '64px 24px 80px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 42, fontWeight: 900, color: '#1f3d63', lineHeight: 1.05 }}>Workshop Registration</h1>
          <p style={{ marginTop: 10, color: '#536987', fontWeight: 700, lineHeight: 1.8 }}>
            {workshop.name} • {workshop.date} • {workshop.time}
          </p>
        </div>
        <button
          onClick={() => navigate('/workshops')}
          style={{ padding: '10px 14px', borderRadius: 12, border: '1.5px solid #1f3d63', background: 'transparent', color: '#1f3d63', fontWeight: 900, cursor: 'pointer' }}
        >
          Back
        </button>
      </div>

      <div style={{ marginTop: 18, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        {[1, 2, 3, 4].map((s) => (
          <div
            key={s}
            style={{
              padding: '8px 12px',
              borderRadius: 999,
              border: `1.5px solid ${s === step ? '#3f7da0' : 'rgba(219,227,237,0.9)'}`,
              background: s === step ? 'rgba(63,125,160,0.12)' : 'rgba(255,255,255,0.7)',
              color: '#1f3d63',
              fontWeight: 900,
              fontSize: 12,
            }}
          >
            {s}
          </div>
        ))}
      </div>

      <div style={{ marginTop: 18 }}>
        {step === 1 && (
          <StepShell step={1} title="Personal Details">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 14 }}>
              <Field label="Name">
                <input style={inputStyle} value={form.fullName} onChange={(e) => set('fullName', e.target.value)} placeholder="Full Name" />
              </Field>
              <Field label="Email">
                <input style={inputStyle} value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="Email" type="email" />
              </Field>
              <Field label="Phone">
                <input style={inputStyle} value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="Phone" />
              </Field>
              <Field label="WhatsApp">
                <input style={inputStyle} value={form.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} placeholder="WhatsApp Number" />
              </Field>
              <Field label="College">
                <input style={inputStyle} value={form.college} onChange={(e) => set('college', e.target.value)} placeholder="College" />
              </Field>
              <Field label="Qualification">
                <input style={inputStyle} value={form.qualification} onChange={(e) => set('qualification', e.target.value)} placeholder="Qualification" />
              </Field>
              <Field label="City">
                <input style={inputStyle} value={form.city} onChange={(e) => set('city', e.target.value)} placeholder="City" />
              </Field>
              <Field label="State">
                <input style={inputStyle} value={form.state} onChange={(e) => set('state', e.target.value)} placeholder="State" />
              </Field>
            </div>
          </StepShell>
        )}

        {step === 2 && (
          <StepShell step={2} title="Workshop Details">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 14 }}>
              <Field label="Workshop Name">
                <input style={inputStyle} value={workshop.name} readOnly />
              </Field>
              <Field label="Batch">
                <input style={inputStyle} value={form.batch} onChange={(e) => set('batch', e.target.value)} placeholder="Batch" />
              </Field>
              <Field label="Coupon Code (optional)">
                <input style={inputStyle} value={form.couponCode} onChange={(e) => set('couponCode', e.target.value)} placeholder="Coupon Code" />
              </Field>
              <Field label="Payment Type">
                <select style={inputStyle} value={form.paymentType} onChange={(e) => set('paymentType', e.target.value)}>
                  <option value="free">Free</option>
                  <option value="paid">Paid</option>
                </select>
              </Field>
            </div>
          </StepShell>
        )}

        {step === 3 && (
          <StepShell step={3} title="Career Details">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 14 }}>
              <Field label="Current Status">
                <select style={inputStyle} value={form.currentStatus} onChange={(e) => set('currentStatus', e.target.value)}>
                  <option value="student">Student</option>
                  <option value="working">Working</option>
                  <option value="unemployed">Looking</option>
                </select>
              </Field>
              <Field label="Interested Program">
                <select style={inputStyle} value={form.interestedProgram} onChange={(e) => set('interestedProgram', e.target.value)}>
                  <option value="YIEP">YIEP</option>
                  <option value="YBLP">YBLP</option>
                </select>
              </Field>
              <Field label="Skills (optional)">
                <input style={inputStyle} value={form.skills} onChange={(e) => set('skills', e.target.value)} placeholder="Python, ML, Prompting..." />
              </Field>
              <Field label="Career Goal">
                <input style={inputStyle} value={form.careerGoal} onChange={(e) => set('careerGoal', e.target.value)} placeholder="Your goal" />
              </Field>
            </div>
          </StepShell>
        )}

        {step === 4 && (
          <StepShell step={4} title="Confirmation">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 14 }}>
              <div style={{ gridColumn: '1 / -1' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 6 }}>
                  <input type="checkbox" checked={form.acceptTerms} onChange={(e) => set('acceptTerms', e.target.checked)} />
                  <span style={{ fontWeight: 800, color: '#1f3d63' }}>I agree to the Terms</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8 }}>
                  <input type="checkbox" checked={form.acceptPrivacy} onChange={(e) => set('acceptPrivacy', e.target.checked)} />
                  <span style={{ fontWeight: 800, color: '#1f3d63' }}>I agree to the Privacy Policy</span>
                </div>
              </div>
            </div>
          </StepShell>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginTop: 16, flexWrap: 'wrap' }}>
          <button
            onClick={prev}
            disabled={step === 1}
            style={{
              padding: '12px 16px',
              borderRadius: 12,
              border: step === 1 ? '1.5px solid rgba(219,227,237,0.9)' : '1.5px solid #1f3d63',
              background: 'transparent',
              color: '#1f3d63',
              fontWeight: 900,
              cursor: step === 1 ? 'not-allowed' : 'pointer',
              opacity: step === 1 ? 0.6 : 1,
              minWidth: 160,
            }}
          >
            Back
          </button>

          {step < 4 ? (
            <button
              onClick={next}
              style={{
                padding: '12px 16px',
                borderRadius: 12,
                border: 'none',
                background: 'linear-gradient(135deg, #1f3d63, #3f7da0)',
                color: '#fff',
                fontWeight: 900,
                cursor: 'pointer',
                minWidth: 220,
              }}
            >
              Continue
            </button>
          ) : (
            <button
              onClick={submit}
              disabled={!form.acceptTerms || !form.acceptPrivacy}
              style={{
                padding: '12px 16px',
                borderRadius: 12,
                border: 'none',
                background: 'linear-gradient(135deg, #1f3d63, #3f7da0)',
                color: '#fff',
                fontWeight: 900,
                cursor: !form.acceptTerms || !form.acceptPrivacy ? 'not-allowed' : 'pointer',
                opacity: !form.acceptTerms || !form.acceptPrivacy ? 0.6 : 1,
                minWidth: 220,
              }}
            >
              Submit Registration
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

