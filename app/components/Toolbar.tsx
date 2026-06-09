'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Search, DoorOpen, Users, User } from 'lucide-react';

const tabs = [
  { label: '홈',     href: '/',           Icon: Home,     center: false },
  { label: '탐색',   href: '/explore',    Icon: Search,   center: false },
  { label: '내 방',  href: '/room',       Icon: DoorOpen, center: true  },
  { label: '커뮤니티',href: '/community', Icon: Users,    center: false },
  { label: '프로필', href: '/profile',    Icon: User,     center: false },
];

export default function Toolbar() {
  const pathname = usePathname();

  return (
    <nav style={{
      position: 'fixed', bottom: 0, left: 0, right: 0,
      background: 'rgba(255,255,255,0.96)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      borderTop: '1px solid rgba(0,0,0,0.07)',
      display: 'flex',
      zIndex: 100,
      paddingBottom: 'env(safe-area-inset-bottom)',
    }}>
      {tabs.map(({ label, href, Icon, center }) => {
        const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
        if (center) {
          return (
            <Link key={href} href={href} style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 3,
              padding: '8px 0 12px',
              textDecoration: 'none',
            }}>
              <div style={{
                width: 44, height: 44,
                borderRadius: 14,
                background: active ? '#3D6B4F' : '#1C1C1E',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.18)',
                marginTop: -12,
              }}>
                <Icon size={20} strokeWidth={1.8} color="#fff" />
              </div>
              <span style={{ fontSize: 10, fontWeight: 500, color: active ? '#3D6B4F' : '#AEAEB2' }}>
                {label}
              </span>
            </Link>
          );
        }
        return (
          <Link key={href} href={href} style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 3,
            padding: '10px 0 12px',
            textDecoration: 'none',
            color: active ? '#3D6B4F' : '#AEAEB2',
            position: 'relative',
          }}>
            {active && (
              <span style={{
                position: 'absolute', top: 0, left: '50%',
                transform: 'translateX(-50%)',
                width: 28, height: 2,
                borderRadius: '0 0 2px 2px',
                background: '#3D6B4F',
              }} />
            )}
            <Icon size={22} strokeWidth={active ? 2.2 : 1.6} />
            <span style={{ fontSize: 10, fontWeight: active ? 600 : 400 }}>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
