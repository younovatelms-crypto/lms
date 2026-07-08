import React from 'react';
import { youvaTheme } from './youvaTokens';

export default function SectionShell({
  children,
  paddingY = 64,
  paddingTop = null,
  paddingBottom = null,
  maxWidth = 1200,
  id,
}) {
  const pt = paddingTop ?? paddingY;
  const pb = paddingBottom ?? 20;

  return (
    <section id={id} style={{ padding: `${pt}px 0 ${pb}px` }}>
      <div style={{ maxWidth, margin: '0 auto', padding: '0 24px' }}>{children}</div>
    </section>
  );
}

export function Panel({
  children,
  padding = 18,
  style,
  radius,
  background,
}) {
  const r = radius ?? youvaTheme.radius.lg;
  return (
    <div
      style={{
        borderRadius: r,
        background: background ?? youvaTheme.colors.panel,
        border: `1px solid ${youvaTheme.colors.border}`,
        boxShadow: youvaTheme.shadow.deep,
        padding,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

