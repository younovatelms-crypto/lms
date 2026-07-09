import React, { useEffect, useRef, useState } from 'react';
import { youvaTheme } from './youvaTokens';

export function useScrollReveal(threshold = 0.15) {

  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, visible];
}

import { youvaTheme } from './youvaTokens';

export default function SectionShell({
  children,
  paddingY = 64,
  paddingTop = null,
  paddingBottom = null,
  maxWidth = 1200,
  id,
  reveal = true,
  tone = 'primary', // 'primary' | 'secondary' | 'alt'
}) {
  const pt = paddingTop ?? paddingY;
  const pb = paddingBottom ?? 20;
  const [ref, visible] = useScrollReveal();

  const background =
    tone === 'secondary'
      ? 'rgba(15,23,42,0.55)'
      : tone === 'alt'
      ? 'rgba(17,24,39,0.55)'
      : 'rgba(8,17,32,0.55)';

  return (
    <section
      id={id}
      ref={reveal ? ref : undefined}
      style={{
        padding: `${pt}px 0 ${pb}px`,
        background,
        opacity: reveal ? (visible ? 1 : 0) : 1,
        transform: reveal ? (visible ? 'translateY(0)' : 'translateY(32px)') : 'none',
        transition: 'opacity 0.7s ease, transform 0.7s ease',
      }}
    >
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
  dark = true,
  hoverable = true,
}) {
  return (
    <div
      style={{
        borderRadius: radius ?? 22,
        background: background ?? (dark ? 'rgba(22,33,62,.82)' : youvaTheme.colors.backgroundSecondary),
        border: `1px solid rgba(255,255,255,.08)`,
        boxShadow: dark ? '0 15px 45px rgba(0,0,0,.35)' : undefined,
        padding,
        backdropFilter: dark ? 'blur(20px)' : 'none',
        transition: hoverable ? 'transform 250ms ease, box-shadow 250ms ease' : undefined,
        ...style,
      }}
      onMouseEnter={(e) => {
        if (!hoverable || !dark) return;
        e.currentTarget.style.transform = 'translateY(-8px) scale(1.02)';
        e.currentTarget.style.boxShadow = '0 15px 55px rgba(0,0,0,.45)';
      }}
      onMouseLeave={(e) => {
        if (!hoverable || !dark) return;
        e.currentTarget.style.transform = 'translateY(0) scale(1.00)';
        e.currentTarget.style.boxShadow = '0 15px 45px rgba(0,0,0,.35)';
      }}
    >
      {children}
    </div>
  );
}

