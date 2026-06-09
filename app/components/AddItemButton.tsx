'use client';
import { Plus, Sparkles } from 'lucide-react';
import { useState } from 'react';

export default function AddItemButton() {
  const [pressed, setPressed] = useState(false);

  return (
    <button
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
      onMouseLeave={() => setPressed(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        padding: '8px 14px',
        borderRadius: 20,
        border: '2px solid #a0c800',
        background: pressed
          ? 'linear-gradient(135deg, #a0c800, #7aaa00)'
          : 'linear-gradient(135deg, #c8f000, #a0c800)',
        boxShadow: pressed
          ? '0 1px 0 #7aaa00, inset 0 2px 4px rgba(0,0,0,0.15)'
          : '0 3px 0 #7aaa00, 0 4px 8px rgba(160,200,0,0.35)',
        transform: pressed ? 'translateY(2px)' : 'translateY(0)',
        cursor: 'pointer',
        transition: 'all 0.08s ease',
        color: '#2a4000',
        fontWeight: 800,
        fontSize: 13,
        letterSpacing: 0.3,
      }}
    >
      <Sparkles size={14} strokeWidth={2.5} />
      아이템 추가
      <Plus size={16} strokeWidth={3} />
    </button>
  );
}
