'use client';
import { Bell } from 'lucide-react';
import LogoLink from './LogoLink';

interface HeaderProps {
  title?: string;
}

export default function Header({ title }: HeaderProps) {
  return (
    <header style={{
      position: 'fixed', top: 0, left: 0, right: 0,
      background: 'rgba(255,255,255,0.92)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      borderBottom: '1px solid rgba(0,0,0,0.07)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 20px',
      height: 56,
      zIndex: 100,
    }}>
      <LogoLink />
      <button style={{
        background: 'none', border: 'none', cursor: 'pointer',
        padding: 8, color: '#3C3C43', display: 'flex',
        borderRadius: 10,
      }}>
        <Bell size={20} strokeWidth={1.8} />
      </button>
    </header>
  );
}
