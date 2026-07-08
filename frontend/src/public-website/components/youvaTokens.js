export const youvaTheme = {
  colors: {
    bg: '#f5f8fc',
    panel: 'rgba(255,255,255,0.82)',
    panelSolid: '#ffffff',
    text: '#1f3d63',
    muted: '#536987',
    border: 'rgba(219,227,237,0.9)',
    borderSoft: 'rgba(219,227,237,0.6)',
    brand1: '#1f3d63',
    brand2: '#3f7da0',
    accent: '#7c3aed',
    accent2: '#0d9488',
    footer: '#0f1e37',
  },
  radius: {
    xl: 26,
    lg: 20,
    md: 16,
    sm: 12,
    pill: 999,
  },
  shadow: {
    soft: '0 18px 50px rgba(31,61,99,0.08)',
    glow: '0 30px 100px rgba(31,61,99,0.05)',
    deep: '0 20px 70px rgba(31,61,99,0.10)',
  },
};

export const youvaCTA = {
  primaryStyle: {
    padding: '12px 18px',
    borderRadius: 12,
    border: 'none',
    cursor: 'pointer',
    color: '#fff',
    fontWeight: 950,
    background: 'linear-gradient(135deg, #1f3d63, #3f7da0)',
  },
  secondaryStyle: {
    padding: '12px 18px',
    borderRadius: 12,
    border: '1.5px solid rgba(31,61,99,0.35)',
    cursor: 'pointer',
    color: '#1f3d63',
    fontWeight: 950,
    background: 'rgba(255,255,255,0.65)',
  },
  linkStyle: {
    padding: 0,
    border: 'none',
    background: 'none',
    cursor: 'pointer',
    color: '#1f3d63',
    fontWeight: 900,
    textDecoration: 'underline',
  },
};

export function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

