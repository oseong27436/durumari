'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Heart } from 'lucide-react';
import { supabase, RoomRow } from '../../lib/supabase';
import LogoLink from '../../components/LogoLink';
import { dbItemsToPlaced, PlacedItem } from '../../components/RoomContext';
import IsometricRoom from '../../components/IsometricRoom';

export default function ViewRoomPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [room, setRoom] = useState<RoomRow | null>(null);
  const [items, setItems] = useState<PlacedItem[]>([]);
  const [liked, setLiked] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('rooms')
        .select('*')
        .eq('id', id)
        .single();

      if (data) {
        setRoom(data);
        setItems(dbItemsToPlaced(data.items));
      }
      setLoading(false);
    })();
  }, [id]);

  async function handleLike() {
    if (liked || !room) return;
    setLiked(true);
    setRoom(r => r ? { ...r, likes: r.likes + 1 } : r);
    const stored = JSON.parse(localStorage.getItem('durumari_liked') ?? '[]') as string[];
    if (!stored.includes(room.id)) {
      localStorage.setItem('durumari_liked', JSON.stringify([...stored, room.id]));
    }
    await supabase.from('rooms').update({ likes: room.likes + 1 }).eq('id', room.id);
  }

  if (loading) {
    return (
      <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F0EDE6' }}>
        <p style={{ fontSize: 13, color: '#AEAEB2' }}>불러오는 중...</p>
      </div>
    );
  }

  if (!room) {
    return (
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#F0EDE6', gap: 12 }}>
        <p style={{ fontSize: 15, color: '#1C1C1E', fontWeight: 600 }}>방을 찾을 수 없어요</p>
        <button onClick={() => router.back()} style={{ fontSize: 13, color: '#8E8E93', background: 'none', border: 'none', cursor: 'pointer' }}>돌아가기</button>
      </div>
    );
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#F0EDE6' }}>

      {/* 헤더 */}
      <header style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        background: 'rgba(240,237,230,0.92)',
        backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(0,0,0,0.06)',
        display: 'flex', alignItems: 'center', padding: '0 16px', height: 56, gap: 12,
      }}>
        <button
          onClick={() => router.back()}
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, display: 'flex', color: '#1C1C1E' }}
        >
          <ArrowLeft size={20} strokeWidth={2} />
        </button>
        <LogoLink />
        <span style={{ fontSize: 14, fontWeight: 600, color: '#6C6C70', flex: 1, marginLeft: 6 }}>
          {room.nickname}의 방
        </span>
        <button
          onClick={handleLike}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '8px 14px', borderRadius: 20, border: 'none',
            background: liked ? '#FF3B30' : '#fff',
            color: liked ? '#fff' : '#FF3B30',
            fontSize: 13, fontWeight: 600, cursor: liked ? 'default' : 'pointer',
            boxShadow: '0 1px 4px rgba(0,0,0,0.1)',
            transition: 'all 0.15s',
          }}
        >
          <Heart size={14} strokeWidth={liked ? 0 : 1.8} fill={liked ? '#fff' : 'none'} />
          {room.likes}
        </button>
      </header>

      {/* 방 뷰 */}
      <main style={{
        flex: 1,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '72px 24px 32px',
        overflow: 'hidden',
      }}>
        <div style={{ transform: 'scale(1.25)', transformOrigin: 'center center', width: '100%' }}>
          <IsometricRoom readonly showGrid={false} externalItems={items} />
        </div>
      </main>

      {/* 하단 정보 */}
      <div style={{
        padding: '16px 20px 32px',
        background: '#fff',
        borderTop: '1px solid #F0EDE6',
      }}>
        <p style={{ fontSize: 15, fontWeight: 700, color: '#1C1C1E', marginBottom: 4 }}>{room.nickname}의 방</p>
        <p style={{ fontSize: 12, color: '#AEAEB2' }}>
          아이템 {items.length}개 · {new Date(room.published_at).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' })} 공유
        </p>
      </div>

    </div>
  );
}
