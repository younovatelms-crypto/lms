import React from 'react';
import { youvaCTA } from './youvaTokens';

export default function OutlineButton({ children, onClick, style, type = 'button' }) {
  return (
    <button type={type} onClick={onClick} style={{ ...youvaCTA.secondaryStyle, ...style }}>
      {children}
    </button>
  );
}

