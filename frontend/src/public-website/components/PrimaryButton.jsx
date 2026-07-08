import React from 'react';
import { youvaCTA } from './youvaTokens';

export default function PrimaryButton({ children, onClick, style, type = 'button' }) {
  return (
    <button type={type} onClick={onClick} style={{ ...youvaCTA.primaryStyle, ...style }}>
      {children}
    </button>
  );
}

