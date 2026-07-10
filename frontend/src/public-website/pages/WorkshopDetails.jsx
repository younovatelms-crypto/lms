import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchWorkshopById,
  selectCurrentWorkshop,
  selectCurrentStatus,
} from '../../features/workshops/workshopSlice';

const fmt = (d) => {
  try { return new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: '2-digit' }); }
  catch { return d || '—'; }
};

const InfoPill = ({ label, value }) => (
  <div style={{ padding: '10px 12px', borderRadius: 16, background: '#FFFFFF', border: '1px solid #E2E8F0', minWidth: 170 }}>
    <div style={{ fontSize: 12, fontWeight: 900, color: '#475569', textTransform: 'uppercase' }}>{label}</div>
    <div style={{ marginTop: 6, fontSize: 14, fontWeight: 950, color: '#0F172A' }}>{value}</div>
  </div>
);

export default function WorkshopDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const workshop = useSelector(selectCurrentWorkshop);
  const status = useSelector(selectCurrentStatus);

  useEffect(() => {
    if (id) dispatch(fetchWorkshopById(id));
  }, [id, dispatch]);

  if (status === 'loading') {
    return (
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '80px 24px', textAlign: 'center', color: '#475569' }}>
        Loading workshop...
      </div>
    );
  }

  if (status === 'failed' || (!workshop && status === 'succeeded')) {
    return (
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '80px 24px', textAlign: 'center', color: '#475569' }}>
        Workshop not found.{' '}
        <button onClick={() => navigate('/workshops')} style={{ background: 'none', border: 'none', color: '#2563EB', cursor: 'pointer', fontWeight: 700 }}>
          Back to Workshops
        </button>
      </div>
    );
  }

  if (!workshop) return null;

  const isPaid = workshop.isPaid ?? (workshop.feeType === 'Paid') ?? false;
  const trainerName = workshop.trainerName || workshop.trainerId?.name || '—';
  const isUpcoming = ['Published', 'upcoming'].includes(workshop.status);

  return (
    <div style={{ background: '#0F172A', minHeight: '100vh' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '64px 24px 80px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 18, alignItems: 'start' }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 900, color: '#475569', textTransform: 'uppercase', letterSpacing: 0.6 }}>
              Workshop Details
            </div>
            <h1 style={{ marginTop: 10, fontSize: 40, fontWeight: 900, color: '#0F172A', lineHeight: 1.1 }}>
              {workshop.title}
            </h1>
            {workshop.subtitle && (
              <p style={{ marginTop: 8, color: '#475569', fontWeight: 700, fontSize: 16 }}>{workshop.subtitle}</p>
            )}
            <p style={{ marginTop: 12, color: '#475569', lineHeight: 1.8, fontWeight: 700 }}>
              {workshop.description}
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 18 }}>
              <InfoPill label="Trainer" value={trainerName} />
              <InfoPill label="Date" value={fmt(workshop.date || workshop.startDate)} />
              <InfoPill label="Duration" value={workshop.duration ? `${workshop.duration} min` : '90 min'} />
              <InfoPill label="Mode" value={workshop.mode || 'Online'} />
              <InfoPill label="Seats" value={`${workshop.availableSeats ?? workshop.maxSeats ?? 0} available`} />
            </div>

            {workshop.learningOutcomes && (
              <div style={{ marginTop: 22, borderRadius: 18, background: '#FFFFFF', border: '1px solid #E2E8F0', padding: 18 }}>
                <div style={{ fontSize: 14, fontWeight: 900, color: '#0F172A' }}>Learning Outcomes</div>
                <p style={{ marginTop: 10, color: '#475569', fontWeight: 700, lineHeight: 1.8 }}>{workshop.learningOutcomes}</p>
              </div>
            )}

            {workshop.prerequisites && (
              <div style={{ marginTop: 14, borderRadius: 18, background: '#FFFFFF', border: '1px solid #E2E8F0', padding: 18 }}>
                <div style={{ fontSize: 14, fontWeight: 900, color: '#0F172A' }}>Prerequisites</div>
                <p style={{ marginTop: 10, color: '#475569', fontWeight: 700, lineHeight: 1.8 }}>{workshop.prerequisites}</p>
              </div>
            )}
          </div>

          <div>
            <div style={{ borderRadius: 18, background: '#FFFFFF', border: '1px solid #E2E8F0', boxShadow: '0 20px 70px rgba(0,0,0,0.4)', padding: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
                <div style={{ fontSize: 12, fontWeight: 900, color: '#475569', textTransform: 'uppercase' }}>Pricing</div>
                <div style={{
                  padding: '8px 12px', borderRadius: 999,
                  background: isPaid ? 'rgba(124,58,237,0.12)' : 'rgba(6,182,212,0.12)',
                  border: `1px solid ${isPaid ? 'rgba(124,58,237,0.3)' : 'rgba(6,182,212,0.3)'}`,
                  color: isPaid ? '#A78BFA' : '#22D3EE', fontWeight: 900, fontSize: 12,
                }}>
                  {isPaid ? 'Paid' : 'Free'} Workshop
                </div>
              </div>

              <div style={{ marginTop: 14, fontSize: 14, fontWeight: 900, color: '#0F172A' }}>
                {workshop.certificateEnabled ? 'Certificate Included' : 'No Certificate'}
              </div>

              <div style={{ marginTop: 12, color: '#475569', fontWeight: 700, lineHeight: 1.7, fontSize: 13 }}>
                Seats are limited. Register now to reserve your place.
              </div>

              <div style={{ marginTop: 16, display: 'grid', gap: 12 }}>
                {isUpcoming && (
                  <button
                    onClick={() => navigate(`/workshop/register?workshopId=${workshop._id}`)}
                    style={{
                      padding: '12px 14px', borderRadius: 12, border: 'none',
                      background: 'linear-gradient(135deg, #1E3A8A, #2563EB)',
                      color: '#fff', fontWeight: 900, cursor: 'pointer', fontSize: 14,
                      boxShadow: '0 4px 16px rgba(37,99,235,0.35)',
                    }}
                  >
                    Register for Workshop
                  </button>
                )}
                <button
                  onClick={() => navigate('/workshops')}
                  style={{
                    padding: '12px 14px', borderRadius: 12,
                    border: '1.5px solid #E2E8F0',
                    background: 'transparent', color: '#475569', fontWeight: 900, cursor: 'pointer', fontSize: 14,
                  }}
                >
                  Back to Workshops
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
