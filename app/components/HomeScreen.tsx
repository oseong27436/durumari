'use client';
import Link from 'next/link';
import { Search, Bell, ChevronRight, Heart } from 'lucide-react';
import Toolbar from './Toolbar';
import LogoLink from './LogoLink';

const POPULAR_ROOMS = [
  { id: 1, name: '따뜻한 독서가의 방', author: 'miso',     likes: '1.3K', bg: 'linear-gradient(135deg,#C9B99A,#A08060)', img: '/room-book.jpg' },
  { id: 2, name: '큐티뽀짝룸',         author: 'jayden',   likes: '980',  bg: 'linear-gradient(135deg,#F4C0D0,#E890A8)', img: '/room-cute.jpg' },
  { id: 3, name: '게임 덕후의 방',     author: 'gamekid',  likes: '1.1K', bg: 'linear-gradient(135deg,#8A9EC9,#5A6EA0)', img: '/room-game.png' },
  { id: 4, name: '음악이 흐르는 방',   author: 'bluejazz', likes: '784',  bg: 'linear-gradient(135deg,#B99AC9,#8A6AA0)', img: '/room-music.jpg' },
];

const COMMUNITIES = [
  { id: 'book',    label: '책',  icon: '/icons/book.png'    },
  { id: 'music',   label: '음악', icon: '/icons/music.png'   },
  { id: 'pet',     label: '펫',  icon: '/icons/pet.png'     },
  { id: 'game',    label: '게임', icon: '/icons/game.png'    },
  { id: 'fitness', label: '운동', icon: '/icons/fitness.png' },
  { id: 'fashion', label: '패션', icon: '/icons/fashion.png' },
];

export default function HomeScreen() {
  return (
    <div style={{ minHeight: '100%', background: '#F0EDE6', display: 'flex', flexDirection: 'column' }}>

      {/* 헤더 */}
      <header style={{
        position: 'fixed', top: 0, left: 0, right: 0,
        background: 'rgba(240,237,230,0.92)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(0,0,0,0.06)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 20px', height: 56, zIndex: 100,
      }}>
        <LogoLink />
        <div style={{ display: 'flex', gap: 4 }}>
          <button style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 8, color: '#3C3C43', display: 'flex', borderRadius: 10 }}>
            <Search size={20} strokeWidth={1.8} />
          </button>
          <button style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 8, color: '#3C3C43', display: 'flex', borderRadius: 10 }}>
            <Bell size={20} strokeWidth={1.8} />
          </button>
        </div>
      </header>

      {/* 스크롤 콘텐츠 */}
      <main style={{ flex: 1, paddingTop: 56, paddingBottom: 80, overflowY: 'auto' }}>

        {/* 히어로 — 방 레퍼런스 이미지 */}
        <section style={{
          margin: '16px 16px 0',
          borderRadius: 20,
          overflow: 'hidden',
          boxShadow: '0 4px 20px rgba(0,0,0,0.13)',
          position: 'relative',
        }}>
          <img
            src="/hero-room.jpg"
            alt="방 레퍼런스"
            style={{ width: '100%', display: 'block', height: 300, objectFit: 'cover', objectPosition: 'center' }}
          />
          {/* 하단 그라디언트 오버레이 + 텍스트 */}
          <div style={{
            position: 'absolute', bottom: 0, left: 0, right: 0,
            background: 'linear-gradient(to top, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.2) 60%, transparent 100%)',
            padding: '48px 20px 22px',
          }}>
            <p style={{ fontSize: 20, fontWeight: 800, color: '#fff', letterSpacing: -0.5, lineHeight: 1.3, marginBottom: 16 }}>
              당신의 취향을<br />3D 방으로 표현해보세요
            </p>
            <Link href="/room" style={{
              display: 'inline-block',
              padding: '10px 22px', borderRadius: 12,
              background: '#fff', color: '#1C1C1E',
              fontSize: 13, fontWeight: 700, textDecoration: 'none', letterSpacing: -0.1,
            }}>
              내 방 꾸미기
            </Link>
          </div>
        </section>

        {/* 오늘의 인기 방 */}
        <section style={{ marginTop: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px', marginBottom: 12 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: '#1C1C1E', letterSpacing: -0.3 }}>인기 방</h3>
            <button style={{ display: 'flex', alignItems: 'center', gap: 1, background: 'none', border: 'none', cursor: 'pointer', color: '#8E8E93', fontSize: 12, fontWeight: 500 }}>
              더보기 <ChevronRight size={14} strokeWidth={2} />
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
            {POPULAR_ROOMS.map(room => (
              <div key={room.id} style={{ cursor: 'pointer' }}>
                {/* 썸네일 — 정사각형 */}
                <div style={{ width: '100%', aspectRatio: '1 / 1', background: room.bg, overflow: 'hidden', position: 'relative' }}>
                  {room.img && (
                    <img src={room.img} alt={room.name}
                      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                  )}
                </div>
                <div style={{ padding: '8px 12px 12px', background: '#fff' }}>
                  <p style={{
                    fontSize: 12, fontWeight: 600, color: '#1C1C1E',
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginBottom: 2,
                  }}>
                    {room.name}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 11, color: '#8E8E93' }}>{room.author}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 2, fontSize: 11, color: '#8E8E93' }}>
                      <Heart size={10} strokeWidth={1.8} /> {room.likes}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 인기 커뮤니티 */}
        <section style={{ marginTop: 28, paddingBottom: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px', marginBottom: 14 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: '#1C1C1E', letterSpacing: -0.3 }}>커뮤니티</h3>
            <button style={{ display: 'flex', alignItems: 'center', gap: 1, background: 'none', border: 'none', cursor: 'pointer', color: '#8E8E93', fontSize: 12, fontWeight: 500 }}>
              더보기 <ChevronRight size={14} strokeWidth={2} />
            </button>
          </div>

          <div style={{ display: 'flex', gap: 8, padding: '0 16px', overflowX: 'auto', scrollbarWidth: 'none' }}>
            {COMMUNITIES.map(c => (
              <button key={c.id} style={{
                flexShrink: 0,
                background: '#fff',
                border: 'none',
                borderRadius: 16,
                padding: '12px 10px 10px',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                cursor: 'pointer',
                boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
                width: 72,
              }}>
                <img src={c.icon} alt={c.label} style={{ width: 36, height: 36, objectFit: 'contain' }} />
                <span style={{ fontSize: 11, fontWeight: 600, color: '#1C1C1E' }}>{c.label}</span>
              </button>
            ))}
          </div>
        </section>

      </main>

      <Toolbar />
    </div>
  );
}
