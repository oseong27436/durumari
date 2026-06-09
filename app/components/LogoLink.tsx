'use client';
import Link from 'next/link';

export default function LogoLink() {
  return (
    <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 5 }}>
      <span style={{
        fontSize: 18, fontWeight: 800, color: '#1C1C1E', letterSpacing: -0.5,
      }}>
        두루마리
      </span>
    </Link>
  );
}
