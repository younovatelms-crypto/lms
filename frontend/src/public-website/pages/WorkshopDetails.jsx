import React from 'react';

const Workshop = ({ w }) => {
  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '64px 24px 80px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 18, alignItems: 'start' }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 900, color: '#536987', textTransform: 'uppercase', letterSpacing: 0.6 }}>
            Workshop Details
          </div>
          <h1 style={{ marginTop: 10, fontSize: 40, fontWeight: 900, color: '#1f3d63', lineHeight: 1.1 }}>
            {w.name}
          </h1>
          <p style={{ marginTop: 12, color: '#536987', lineHeight: 1.8, fontWeight: 700 }}>
            {w.overview}
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 18 }}>
            <InfoPill label="Trainer" value={w.trainer} />
            <InfoPill label="Date" value={w.date} />
            <InfoPill label="Time" value={w.time} />
            <InfoPill label="Duration" value={w.duration} />
            <InfoPill label="Seats" value={`${w.seats}`} />
          </div>

          <div style={{ marginTop: 22, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 14 }}>
            {w.outcomes.map((o) => (
              <div key={o} style={{ padding: 14, borderRadius: 16, background: 'rgba(255,255,255,0.82)', border: '1px solid rgba(219,227,237,0.9)' }}>
                <div style={{ fontSize: 13, fontWeight: 900, color: '#1f3d63' }}>✓ {o}</div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 18, borderRadius: 18, background: 'rgba(255,255,255,0.82)', border: '1px solid rgba(219,227,237,0.9)', padding: 18 }}>
            <div style={{ fontSize: 14, fontWeight: 900, color: '#1f3d63' }}>Agenda (Preview)</div>
            <ul style={{ marginTop: 10, color: '#536987', fontWeight: 700, lineHeight: 1.8 }}>
              {w.agenda.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </div>
        </div>

        <div>
          <div style={{ borderRadius: 18, background: 'rgba(255,255,255,0.86)', border: '1px solid rgba(219,227,237,0.9)', boxShadow: '0 20px 70px rgba(31,61,99,0.08)', padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
              <div style={{ fontSize: 12, fontWeight: 900, color: '#536987', textTransform: 'uppercase' }}>Pricing</div>
              <div style={{ padding: '8px 12px', borderRadius: 999, background: w.isPaid ? 'rgba(124,58,237,0.12)' : 'rgba(13,148,136,0.12)', border: `1px solid ${w.isPaid ? 'rgba(124,58,237,0.25)' : 'rgba(13,148,136,0.25)'}`, color: w.isPaid ? '#7c3aed' : '#0d9488', fontWeight: 900, fontSize: 12 }}>
                {w.isPaid ? 'Paid' : 'Free'} Workshop
              </div>
            </div>

            <div style={{ marginTop: 14, fontSize: 14, fontWeight: 900, color: '#1f3d63' }}>
              {w.certificate ? 'Certificate Included' : 'No Certificate'}
            </div>

            <div style={{ marginTop: 12, color: '#536987', fontWeight: 700, lineHeight: 1.7, fontSize: 13 }}>
              Seats are limited. Register now to reserve your place.
            </div>

            <div style={{ marginTop: 16, display: 'grid', gap: 12 }}>
              <button
                onClick={() => (window.location.href = `/workshop/register?workshopId=${w.id}`)}
                style={{
                  padding: '12px 14px',
                  borderRadius: 12,
                  border: 'none',
                  background: 'linear-gradient(135deg, #1f3d63, #3f7da0)',
                  color: '#fff',
                  fontWeight: 900,
                  cursor: 'pointer',
                  fontSize: 14,
                }}
              >
                Register for Workshop
              </button>
              <button
                onClick={() => (window.location.href = '/workshops')}
                style={{
                  padding: '12px 14px',
                  borderRadius: 12,
                  border: '1.5px solid #1f3d63',
                  background: 'transparent',
                  color: '#1f3d63',
                  fontWeight: 900,
                  cursor: 'pointer',
                  fontSize: 14,
                }}
              >
                Back to Workshops
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const InfoPill = ({ label, value }) => {
  return (
    <div
      style={{
        padding: '10px 12px',
        borderRadius: 16,
        background: 'rgba(255,255,255,0.82)',
        border: '1px solid rgba(219,227,237,0.9)',
        minWidth: 170,
      }}
    >
      <div style={{ fontSize: 12, fontWeight: 900, color: '#536987', textTransform: 'uppercase' }}>{label}</div>
      <div style={{ marginTop: 6, fontSize: 14, fontWeight: 950, color: '#1f3d63' }}>{value}</div>
    </div>
  );
};

export default function WorkshopDetails() {
  // For now this is a UI prototype using mock data.
  const mock = {
    id: '1',
    name: 'Intro to Machine Learning',
    trainer: 'Dr. A. Rahman',
    duration: '90 Minutes',
    date: '2026-07-20',
    time: '10:00 AM',
    seats: 45,
    isPaid: false,
    certificate: true,
    overview: 'Build your first ML pipeline using practical AI patterns—fast, clear, and industry-ready.',
    outcomes: ['Hands-on ML fundamentals', 'Data-to-model workflow', 'Mini capstone deliverable', 'Certificate of completion'],
    agenda: ['Intro to ML concepts', 'Build & train a simple model', 'Evaluate results', 'Wrap-up & next steps'],
  };

  const w = mock;
  return <Workshop w={w} />;
}

