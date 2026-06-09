'use client';
import { useState, useEffect } from 'react';
import { Search, Heart } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Toolbar from '../components/Toolbar';
import LogoLink from '../components/LogoLink';
import IsometricRoom from '../components/IsometricRoom';
import { supabase, RoomRow, RoomItem } from '../lib/supabase';
import { dbItemsToPlaced, PlacedItem } from '../components/RoomContext';

type DisplayRoom = {
  id: string; nickname: string; likes: number;
  img: string | null; items: PlacedItem[] | null; isReal: boolean;
};

const SAMPLE_ROOMS: DisplayRoom[] = [
  { id: 's1', nickname: 'miso',     likes: 1340, img: '/room-book.jpg',  items: null, isReal: false },
  { id: 's2', nickname: 'jayden',   likes: 980,  img: '/room-cute.jpg',  items: null, isReal: false },
  { id: 's3', nickname: 'gamekid',  likes: 1100, img: '/room-game.png',  items: null, isReal: false },
  { id: 's4', nickname: 'bluejazz', likes: 784,  img: '/room-music.jpg', items: null, isReal: false },
];

function fmtLikes(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n);
}

function RoomThumbnail({ items }: { items: PlacedItem[] }) {
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#F0EDE6' }}>
      <div style={{
        position: 'absolute',
        top: 0, left: '50%',
        transform: 'translateX(-50%) scale(0.36)',
        transformOrigin: 'top center',
        width: 520,
        pointerEvents: 'none',
      }}>
        <IsometricRoom readonly showGrid={false} externalItems={items} />
      </div>
    </div>
  );
}

export default function ExplorePage() {
  const [query, setQuery] = useState('');
  const [rooms, setRooms] = useState<DisplayRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('rooms')
        .select('id, nickname, likes, items, published_at')
        .order('published_at', { ascending: false });

      if (data && data.length > 0) {
        setRooms(data.map((r: Pick<RoomRow, 'id'|'nickname'|'likes'|'items'|'published_at'>) => ({
          id: r.id, nickname: r.nickname, likes: r.likes,
          img: null, items: dbItemsToPlaced(r.items as RoomItem[]), isReal: true,
        })));
      } else {
        setRooms(SAMPLE_ROOMS);
      }
      setLoading(false);
    })();
  }, []);

  const visible = rooms.filter(r =>
    !query || r.nickname.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#F0EDE6' }}>

      {/* 헤더 */}
      <header style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        background: 'rgba(240,237,230,0.92)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(0,0,0,0.06)',
        padding: '0 20px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 56 }}>
          <LogoLink />
        </div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: '#fff', borderRadius: 12, padding: '10px 14px',
          boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
          marginBottom: 10,
        }}>
          <Search size={16} strokeWidth={2} color="#9C9890" />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="닉네임으로 검색..."
            style={{ flex: 1, border: 'none', background: 'transparent', fontSize: 14, color: '#1C1C1E', outline: 'none' }}
          />
        </div>
      </header>

      {/* 그리드 */}
      <main style={{ flex: 1, overflowY: 'auto', paddingTop: 120, paddingBottom: 80 }}>
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200 }}>
            <p style={{ fontSize: 13, color: '#AEAEB2' }}>불러오는 중...</p>
          </div>
        ) : visible.length === 0 ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200 }}>
            <p style={{ fontSize: 13, color: '#AEAEB2' }}>검색 결과가 없어요</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
            {visible.map(room => (
              <div
                key={room.id}
                style={{ cursor: 'pointer' }}
                onClick={() => room.isReal ? router.push(`/view/${room.id}`) : undefined}
              >
                <div style={{ width: '100%', aspectRatio: '1 / 1', position: 'relative', overflow: 'hidden' }}>
                  {room.items
                    ? <RoomThumbnail items={room.items} />
                    : room.img
                      ? <img src={room.img} alt={room.nickname} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                      : <div style={{ position: 'absolute', inset: 0, background: '#EDEAE4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <span style={{ fontSize: 36 }}>🏠</span>
                        </div>
                  }
                </div>
                <div style={{ padding: '8px 12px 12px', background: '#fff' }}>
                  <p style={{
                    fontSize: 12, fontWeight: 600, color: '#1C1C1E',
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginBottom: 2,
                  }}>{room.nickname}의 방</p>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 11, color: '#8E8E93' }}>{room.nickname}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 2, fontSize: 11, color: '#8E8E93' }}>
                      <Heart size={10} strokeWidth={1.8} /> {fmtLikes(room.likes)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Toolbar />
    </div>
  );
}
