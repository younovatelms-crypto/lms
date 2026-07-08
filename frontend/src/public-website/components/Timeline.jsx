import React from 'react';
import { youvaTheme } from './youvaTokens';

export default function Timeline({ steps }) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(6, minmax(0,1fr))',
      gap: 10,
      alignItems: 'start',
    }}
    >
      {steps.map((s, idx) => (
        <div key={s.title} style={{
          position: 'relative',
          padding: '14px 12px',
          borderRadius: 18,
          background: 'rgba(255,255,255,0.86)',
          border: `1px solid ${youvaTheme.colors.borderSoft}`,
          minHeight: 92,
        }}>
          <div style={{
            fontSize: 12,
            fontWeight: 1000,
            color: idx === 0 ? youvaTheme.colors.accent : youvaTheme.colors.text,
            textTransform: 'uppercase',
            letterSpacing: 0.6,
          }}>
            {s.label}
          </div>
          <div style={{ marginTop: 8, fontWeight: 1000, color: youvaTheme.colors.text, lineHeight: 1.25 }}>
            {s.title}
          </div>
          {idx < steps.length - 1 && (
            <div aria-hidden style={{
              position: 'absolute',
              right: -12,
              top: 46,
              width: 24,
              height: 24,
              borderRadius: 10,
              background: 'rgba(31,61,99,0.06)',
              border: '1px solid rgba(31,61,99,0.10)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: youvaTheme.colors.muted,
              fontWeight: 1000,
            }}>
              →
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

