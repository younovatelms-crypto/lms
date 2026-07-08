import React from 'react';
import { youvaTheme } from './youvaTokens';

export default function FeatureCards({ items }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 14 }}>
      {items.map((it) => (
        <div
          key={it.title}
          style={{
            borderRadius: 18,
            background: 'rgba(255,255,255,0.86)',
            border: `1px solid ${youvaTheme.colors.borderSoft}`,
            boxShadow: '0 18px 50px rgba(31,61,99,0.06)',
            padding: 16,
            minHeight: 132,
          }}
        >
          <div style={{
            width: 42,
            height: 42,
            borderRadius: 14,
            background: it.kind === 'accent'
              ? 'rgba(124,58,237,0.12)'
              : it.kind === 'teal'
                ? 'rgba(13,148,136,0.12)'
                : 'rgba(63,125,160,0.12)',
            border: `1px solid ${it.kind === 'accent'
              ? 'rgba(124,58,237,0.20)'
              : it.kind === 'teal'
                ? 'rgba(13,148,136,0.18)'
                : 'rgba(63,125,160,0.18)'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 1000,
            color: youvaTheme.colors.text,
            marginBottom: 10,
          }}>
            {it.icon}
          </div>
          <div style={{ fontWeight: 1000, color: youvaTheme.colors.text, lineHeight: 1.2 }}>{it.title}</div>
          <div style={{ marginTop: 8, color: youvaTheme.colors.muted, fontWeight: 800, lineHeight: 1.7, fontSize: 13 }}>
            {it.description}
          </div>
        </div>
      ))}
    </div>
  );
}

