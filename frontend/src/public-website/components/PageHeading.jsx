import React from 'react';
import { useScrollReveal } from './SectionShell';

export default function PageHeading({ eyebrow, title, description, rightBadge = null }) {
  const [ref, visible] = useScrollReveal();

  return (
    <div
      ref={ref}
      style={{
        borderRadius: 24,
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.08)',
        padding: '28px 24px',
        backdropFilter: 'blur(12px)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(24px)',
        transition: 'opacity 0.7s ease, transform 0.7s ease',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap' }}>
        <div style={{ flex: 1 }}>
          {eyebrow && (
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '5px 12px', borderRadius: 999,
              background: 'rgba(37,99,235,0.12)',
              border: '1px solid rgba(37,99,235,0.25)',
              fontSize: 11, fontWeight: 700, letterSpacing: '0.1em',
              color: '#60A5FA', textTransform: 'uppercase',
              marginBottom: 14,
            }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#2563EB', boxShadow: '0 0 6px rgba(37,99,235,0.8)', display: 'inline-block' }} />
              {eyebrow}
            </div>
          )}
          <h1 style={{ fontSize: 42, fontWeight: 800, color: '#F1F5F9', lineHeight: 1.1, letterSpacing: '-0.02em' }}>
            {title}
          </h1>
          {description && (
            <p style={{ marginTop: 14, color: '#94A3B8', fontWeight: 500, lineHeight: 1.8, fontSize: 16, maxWidth: 680 }}>
              {description}
            </p>
          )}
        </div>
        {rightBadge || (
          <div style={{
            width: 72, height: 72, borderRadius: 20,
            background: 'linear-gradient(135deg, rgba(37,99,235,0.2), rgba(124,58,237,0.2))',
            border: '1px solid rgba(37,99,235,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 28,
          }}>🤖</div>
        )}
      </div>
    </div>
  );
}
