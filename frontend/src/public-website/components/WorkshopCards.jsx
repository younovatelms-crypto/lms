import React from 'react';
import { youvaTheme } from './youvaTokens';

function WorkshopBadge({ isPaid, certificate }) {
  const bg = isPaid ? 'rgba(124,58,237,0.12)' : 'rgba(13,148,136,0.12)';
  const border = isPaid ? 'rgba(124,58,237,0.25)' : 'rgba(13,148,136,0.25)';
  const color = isPaid ? youvaTheme.colors.accent : youvaTheme.colors.accent2;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end' }}>
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          padding: '7px 10px',
          borderRadius: 999,
          background: bg,
          border: `1px solid ${border}`,
          color,
          fontWeight: 950,
          fontSize: 12,
        }}
      >
        {isPaid ? 'Paid Workshop' : 'Free Workshop'}
      </span>
      {certificate && (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: '7px 10px',
            borderRadius: 999,
            background: 'rgba(31,61,99,0.06)',
            border: '1px solid rgba(31,61,99,0.10)',
            color: youvaTheme.colors.text,
            fontWeight: 950,
            fontSize: 12,
          }}
        >
          Certificate
        </span>
      )}
    </div>
  );
}

const fmt = (d) => {
  try {
    return new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: '2-digit' });
  } catch {
    return d;
  }
};

export function WorkshopCard({ w, onDetails, onRegister }) {
  return (
    <div
      style={{
        borderRadius: 18,
        background: 'rgba(255,255,255,0.86)',
        border: `1px solid ${youvaTheme.colors.borderSoft}`,
        boxShadow: '0 20px 70px rgba(31,61,99,0.08)',
        padding: 18,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 950, color: youvaTheme.colors.muted, textTransform: 'uppercase', letterSpacing: 0.6 }}>
            AI Workshop
          </div>
          <h3 style={{ marginTop: 6, fontSize: 20, fontWeight: 1000, color: youvaTheme.colors.text, lineHeight: 1.25 }}>{w.name}</h3>
        </div>
        <WorkshopBadge isPaid={w.isPaid} certificate={w.certificate} />
      </div>

      <div style={{ marginTop: 12, color: youvaTheme.colors.muted, lineHeight: 1.8, fontWeight: 800, fontSize: 14 }}>
        <div>
          <b style={{ color: youvaTheme.colors.text }}>Trainer:</b> {w.trainer}
        </div>
        <div>
          <b style={{ color: youvaTheme.colors.text }}>Date:</b> {fmt(w.date)}
        </div>
        <div>
          <b style={{ color: youvaTheme.colors.text }}>Time:</b> {w.time}
        </div>
        <div>
          <b style={{ color: youvaTheme.colors.text }}>Duration:</b> {w.duration}
        </div>
        <div>
          <b style={{ color: youvaTheme.colors.text }}>Seats:</b> {w.seats}
        </div>
      </div>

      <div style={{ marginTop: 12, color: youvaTheme.colors.muted, fontWeight: 800, lineHeight: 1.7 }}>
        {w.description}
      </div>

      <div style={{ display: 'flex', gap: 12, marginTop: 16, flexWrap: 'wrap' }}>
        <button
          onClick={onDetails}
          style={{
            padding: '11px 14px',
            borderRadius: 12,
            border: '1.5px solid rgba(31,61,99,0.35)',
            background: 'transparent',
            color: youvaTheme.colors.text,
            fontWeight: 950,
            cursor: 'pointer',
            flex: '1 1 170px',
          }}
        >
          View Details
        </button>
        <button
          onClick={onRegister}
          style={{
            padding: '11px 14px',
            borderRadius: 12,
            border: 'none',
            background: 'linear-gradient(135deg, #1f3d63, #3f7da0)',
            color: '#fff',
            fontWeight: 950,
            cursor: 'pointer',
            flex: '1 1 170px',
          }}
        >
          Sign Up
        </button>
      </div>
    </div>
  );
}

export default function WorkshopCards({ workshops, onDetails, onRegister }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 16 }}>
      {workshops.map((w) => (
        <WorkshopCard
          key={w.id}
          w={w}
          onDetails={() => onDetails?.(w)}
          onRegister={() => onRegister?.(w)}
        />
      ))}
    </div>
  );
}

