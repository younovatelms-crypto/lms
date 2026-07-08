import React, { useState } from 'react';
import { youvaTheme } from './youvaTokens';

export default function FAQ({ items }) {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      {items.map((it, idx) => {
        const open = idx === openIdx;
        return (
          <div
            key={it.q}
            style={{
              borderRadius: 18,
              background: 'rgba(255,255,255,0.86)',
              border: `1px solid ${youvaTheme.colors.borderSoft}`,
              boxShadow: '0 18px 50px rgba(31,61,99,0.05)',
              overflow: 'hidden',
            }}
          >
            <button
              type="button"
              onClick={() => setOpenIdx((p) => (p === idx ? -1 : idx))}
              style={{
                width: '100%',
                textAlign: 'left',
                padding: '14px 16px',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                gap: 14,
                alignItems: 'center',
              }}
            >
              <div style={{ fontWeight: 1000, color: youvaTheme.colors.text }}>{it.q}</div>
              <div style={{
                width: 28,
                height: 28,
                borderRadius: 12,
                background: 'rgba(31,61,99,0.06)',
                border: '1px solid rgba(31,61,99,0.10)',
                color: youvaTheme.colors.muted,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 1000,
              }}>
                {open ? '−' : '+'}
              </div>
            </button>
            {open && (
              <div style={{ padding: '0 16px 16px', color: youvaTheme.colors.muted, fontWeight: 800, lineHeight: 1.85 }}>
                {it.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

