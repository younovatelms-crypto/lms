import React from 'react';
import { useNavigate } from 'react-router-dom';
import { youvaTheme } from './youvaTokens';

function ProgramCard({ program }) {
  const navigate = useNavigate();

  return (
    <div
      style={{
        borderRadius: 22,
        background: 'rgba(255,255,255,0.86)',
        border: `1px solid ${youvaTheme.colors.border}`,
        boxShadow: youvaTheme.shadow.glow,
        padding: 18,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 14,
        }}
      >
        <div>
          <div style={{ fontWeight: 1000, fontSize: 20, color: youvaTheme.colors.text }}>
            {program.name}
          </div>
          <div style={{ marginTop: 8, color: youvaTheme.colors.muted, fontWeight: 800, lineHeight: 1.7 }}>
            {program.overview}
          </div>

          <div style={{ marginTop: 14, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {program.pills.map((p) => (
              <span
                key={p.label}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 10px',
                  borderRadius: 999,
                  background: p.kind === 'accent'
                    ? 'rgba(124,58,237,0.12)'
                    : p.kind === 'teal'
                      ? 'rgba(13,148,136,0.12)'
                      : 'rgba(31,61,99,0.06)',
                  border: `1px solid ${p.kind === 'accent'
                    ? 'rgba(124,58,237,0.22)'
                    : p.kind === 'teal'
                      ? 'rgba(13,148,136,0.20)'
                      : 'rgba(31,61,99,0.10)'}`,
                  color: p.kind === 'accent' ? youvaTheme.colors.accent : p.kind === 'teal' ? youvaTheme.colors.accent2 : youvaTheme.colors.text,
                  fontWeight: 950,
                  fontSize: 12,
                }}
              >
                {p.label}
              </span>
            ))}
          </div>
        </div>

        <div
          aria-hidden
          style={{
            width: 64,
            height: 64,
            borderRadius: 22,
            background:
              program.name === 'YIEP'
                ? 'linear-gradient(135deg, rgba(124,58,237,0.18), rgba(63,125,160,0.10))'
                : 'linear-gradient(135deg, rgba(63,125,160,0.22), rgba(31,61,99,0.08))',
            border: `1px solid ${youvaTheme.colors.border}`,
          }}
        />
      </div>

      <div style={{ marginTop: 16, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 10 }}>
        {program.stats.map((s) => (
          <div
            key={s.label}
            style={{
              borderRadius: 18,
              background: 'rgba(31,61,99,0.04)',
              border: '1px solid rgba(31,61,99,0.08)',
              padding: 12,
            }}
          >
            <div style={{ fontWeight: 1000, color: youvaTheme.colors.text, fontSize: 12 }}>{s.label}</div>
            <div style={{ marginTop: 6, fontWeight: 1000, color: youvaTheme.colors.muted, fontSize: 13 }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 16, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <button
          onClick={() => navigate('/signup')}
          style={{
            flex: '1 1 180px',
            minWidth: 180,
            padding: '12px 18px',
            borderRadius: 12,
            border: 'none',
            cursor: 'pointer',
            color: '#fff',
            fontWeight: 950,
            background: 'linear-gradient(135deg, #1f3d63, #3f7da0)',
          }}
        >
          Sign Up
        </button>
        <button
          onClick={() => navigate('/programs')}
          style={{
            flex: '1 1 180px',
            minWidth: 180,
            padding: '12px 18px',
            borderRadius: 12,
            border: '1.5px solid rgba(31,61,99,0.35)',
            cursor: 'pointer',
            color: youvaTheme.colors.text,
            fontWeight: 950,
            background: 'rgba(255,255,255,0.65)',
          }}
        >
          View Curriculum
        </button>
      </div>
    </div>
  );
}

export default function ProgramCards({ programs }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 16 }}>
      {programs.map((p) => (
        <ProgramCard key={p.key} program={p} />
      ))}
    </div>
  );
}

