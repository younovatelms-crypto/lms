export const youvaTheme = {
  colors: {
    backgroundPrimary: '#081120',
    backgroundSecondary: '#0F172A',
    cardBackground: '#16213E',

    navbar: 'rgba(8,17,32,0.85)',
    primaryButton: '#2563EB',
    primaryHover: '#3B82F6',

    accentBlue: '#4F8CFF',
    accentCyan: '#22D3EE',
    accentPurple: '#7C3AED',

    success: '#10B981',

    textPrimary: '#FFFFFF',
    textSecondary: '#94A3B8',

    borders: 'rgba(255,255,255,0.08)',
  },

  radius: {
    xl: 22,
    lg: 18,
    md: 14,
    sm: 12,
    pill: 999,
  },

  shadow: {
    card: '0 15px 45px rgba(0,0,0,.35)',
    cardHover: '0 18px 55px rgba(0,0,0,.45)',
  },

  // Backwards-compatible aliases for existing components
  aliases: {
    bg: '#081120',
    bgLight: '#0F172A',
    panel: 'rgba(255,255,255,0.04)',
    panelLight: 'rgba(255,255,255,0.82)',
    panelSolid: '#16213E',
    text: '#FFFFFF',
    textDark: '#081120',
    muted: '#94A3B8',
    mutedDark: '#536987',
    border: 'rgba(255,255,255,0.08)',
    borderLight: 'rgba(219,227,237,0.6)',

    brand1: '#2563EB',
    brand2: '#2563EB',

    accent: '#7C3AED',
    cyan: '#22D3EE',
    accent2: '#10B981',

    footer: '#060D1A',

    glow: 'rgba(37,99,235,0.45)',
    glowPurple: 'rgba(124,58,237,0.45)',
    glowCyan: 'rgba(34,211,238,0.45)',
  },
};

export const youvaCTA = {
  primaryStyle: {
    padding: '13px 28px',
    borderRadius: 18,
    border: 'none',
    cursor: 'pointer',
    color: '#FFFFFF',
    fontWeight: 800,
    fontSize: 15,
    background: 'linear-gradient(90deg, #2563EB, #4F8CFF)',
    boxShadow: '0 0 35px rgba(37,99,235,.45)',
    transition: '300ms ease',
  },
  secondaryStyle: {
    padding: '13px 28px',
    borderRadius: 18,
    border: '1px solid rgba(255,255,255,.12)',
    cursor: 'pointer',
    color: '#FFFFFF',
    fontWeight: 800,
    fontSize: 15,
    background: 'transparent',
    backdropFilter: 'blur(12px)',
    transition: '300ms ease',
  },
};

export function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

