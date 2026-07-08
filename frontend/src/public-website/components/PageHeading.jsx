import React from 'react';
import { youvaTheme } from './youvaTokens';

export default function PageHeading({ eyebrow, title, description, rightBadge = null }) {
  return (
    <div style={{
      borderRadius: 26,
      background: 'linear-gradient(135deg, rgba(31,61,99,0.08), rgba(63,125,160,0.05))',
      border: `1px solid ${youvaTheme.colors.border}`,
      padding: 18,
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 14,
        flexWrap: 'wrap',
      }}>
        <div>
          {eyebrow && (
            <div style={{
              fontSize: 12,
              fontWeight: 1000,
              letterSpacing: '0.08em',
              color: youvaTheme.colors.accent,
              textTransform: 'uppercase',
            }}>
              {eyebrow}
            </div>
          )}
          <h1 style={{ marginTop: 8, fontSize: 40, fontWeight: 1000, color: youvaTheme.colors.text, lineHeight: 1.05 }}>
            {title}
          </h1>
          {description && (
            <p style={{ marginTop: 10, color: youvaTheme.colors.muted, fontWeight: 850, lineHeight: 1.8 }}>
              {description}
            </p>
          )}
        </div>
        {rightBadge || (
          <div style={{ width: 72, height: 72, borderRadius: 24, background: 'rgba(124,58,237,0.12)', border: `1px solid rgba(124,58,237,0.18)` }} />
        )}
      </div>
    </div>
  );
}

