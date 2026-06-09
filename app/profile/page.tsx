'use client';
import { useState, useEffect } from 'react';
import { Settings, Grid3x3, Heart, DoorOpen } from 'lucide-react';
import Toolbar from '../components/Toolbar';
import LogoLink from '../components/LogoLink';
import IsometricRoom from '../components/IsometricRoom';
import NicknameModal from '../components/NicknameModal';
import Link from 'next/link';
import { useNickname } from '../lib/useNickname';
import { useRoom, dbItemsToPlaced, PlacedItem } from '../components/RoomContext';
import { supabase, RoomItem } from '../lib/supabase';

const TABS = ['내 방', '아이템', '좋아요'];

export default function ProfilePage() {
  const [tab, setTab] = useState('내 방');
  const [roomLikes, setRoomLikes] = useState<number | null>(null);
  const [likedRooms, setLikedRooms] = useState<{ id: string; nickname: string; items: PlacedItem[] }[]>([]);
  const { user, loading, saveNickname } = useNickname();
  const { placed } = useRoom();

  useEffect(() => {
    if (!user) return;
    supabase
      .from('rooms').select('likes').eq('user_id', user.id).single()
      .then(({ data }) => { if (data) setRoomLikes(data.likes); });
  }, [user?.id]);

  useEffect(() => {
    if (tab !== '좋아요') return;
    const ids = JSON.parse(localStorage.getItem('durumari_liked') ?? '[]') as string[];
    if (ids.length === 0) { setLikedRooms([]); return; }
    supabase.from('rooms').select('id, nickname, items').in('id', ids)
      .then(({ data }) => {
        if (!data) return;
        setLikedRooms(data.map((r: { id: string; nickname: string; items: RoomItem[] }) => ({
          id: r.id, nickname: r.nickname, items: dbItemsToPlaced(r.items),
        })));
      });
  }, [tab]);

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#F0EDE6' }}>

      {/* 헤더 */}
      <header style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        background: 'rgba(240,237,230,0.92)',
        backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(0,0,0,0.06)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 20px', height: 56,
      }}>
        <LogoLink />
        <button style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, color: '#3C3C43', display: 'flex', borderRadius: 10 }}>
          <Settings size={20} strokeWidth={1.8} />
        </button>
      </header>

      <main style={{ flex: 1, paddingTop: 56, paddingBottom: 80, overflowY: 'auto' }}>

        {/* 프로필 정보 */}
        <div style={{ padding: '24px 20px 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            {/* 아바타 */}
            <div style={{
              width: 72, height: 72, borderRadius: '50%', flexShrink: 0,
              background: 'linear-gradient(135deg,#A8C4B0,#6A9E80)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 2px 12px rgba(61,107,79,0.25)',
            }}>
              <span style={{ fontSize: 28, fontWeight: 800, color: '#fff' }}>{user ? user.nickname[0].toUpperCase() : '?'}</span>
            </div>

            {/* 스탯 */}
            <div style={{ flex: 1, display: 'flex', justifyContent: 'space-around' }}>
              {[
                { label: '방 아이템', value: String(placed.length) },
                { label: '좋아요', value: roomLikes !== null ? String(roomLikes) : '-' },
              ].map(stat => (
                <div key={stat.label} style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: '#1C1C1E', letterSpacing: -0.5 }}>{stat.value}</div>
                  <div style={{ fontSize: 11, color: '#8E8E93', marginTop: 2 }}>{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* 닉네임 + 소개 */}
          <div style={{ marginTop: 14 }}>
            <p style={{ fontSize: 15, fontWeight: 700, color: '#1C1C1E', marginBottom: 3 }}>{user?.nickname ?? '...'}</p>
            <p style={{ fontSize: 13, color: '#6C6C70', lineHeight: 1.5 }}>
              나만의 방을 꾸미는 중 ✨
            </p>
          </div>

          {/* 버튼 */}
          <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
            <button style={{
              flex: 1, padding: '9px 0', borderRadius: 10,
              border: '1.5px solid #D1CEC9', background: '#fff',
              fontSize: 13, fontWeight: 600, color: '#1C1C1E', cursor: 'pointer',
            }}>
              프로필 편집
            </button>
            <Link href="/room" style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
              padding: '9px 16px', borderRadius: 10, background: '#3D6B4F',
              fontSize: 13, fontWeight: 600, color: '#fff', textDecoration: 'none', flexShrink: 0,
            }}>
              <DoorOpen size={14} strokeWidth={2} />
              내 방 꾸미기
            </Link>
          </div>
        </div>

        {/* 탭 */}
        <div style={{
          display: 'flex', marginTop: 20,
          borderBottom: '1px solid #E5E2DC',
          position: 'sticky', top: 56, background: '#F0EDE6', zIndex: 10,
        }}>
          {TABS.map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                flex: 1, padding: '12px 0',
                border: 'none', background: 'none', cursor: 'pointer',
                fontSize: 13, fontWeight: tab === t ? 700 : 400,
                color: tab === t ? '#1C1C1E' : '#AEAEB2',
                borderBottom: tab === t ? '2px solid #1C1C1E' : '2px solid transparent',
                transition: 'all 0.15s',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
              }}
            >
              {t === '내 방' && <DoorOpen size={13} strokeWidth={2} />}
              {t === '아이템' && <Grid3x3 size={13} strokeWidth={2} />}
              {t === '좋아요' && <Heart size={13} strokeWidth={2} />}
              {t}
            </button>
          ))}
        </div>

        {/* 내 방 탭 */}
        {tab === '내 방' && (
          <div>
            {/* 방 프리뷰 */}
            <div style={{ margin: '16px 16px 0', borderRadius: 20, overflow: 'hidden', background: '#fff', boxShadow: '0 2px 12px rgba(0,0,0,0.07)' }}>
              {/* IsometricRoom 축소 렌더 */}
              <div style={{ width: '100%', height: 240, overflow: 'hidden', position: 'relative', background: '#F0EDE6' }}>
                <div style={{
                  position: 'absolute',
                  top: 0, left: 0,
                  width: '145%',
                  transform: 'scale(0.69)',
                  transformOrigin: 'top left',
                  pointerEvents: 'none',
                }}>
                  <IsometricRoom readonly />
                </div>
              </div>
              <div style={{ padding: '14px 16px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <p style={{ fontSize: 14, fontWeight: 700, color: '#1C1C1E', marginBottom: 2 }}>나의 방</p>
                  <p style={{ fontSize: 12, color: '#8E8E93' }}>아이템 {placed.length}개 배치됨</p>
                </div>
                <Link href="/room" style={{
                  padding: '8px 16px', borderRadius: 10, background: '#1C1C1E',
                  color: '#fff', fontSize: 13, fontWeight: 600, textDecoration: 'none',
                }}>
                  편집
                </Link>
              </div>
            </div>

            {/* 최근 아이템 */}
            {placed.length > 0 && (
              <div style={{ padding: '20px 16px 0' }}>
                <p style={{ fontSize: 12, fontWeight: 600, color: '#8E8E93', letterSpacing: 0.2, marginBottom: 10 }}>배치된 아이템</p>
                <div style={{ display: 'flex', gap: 8, overflowX: 'auto', scrollbarWidth: 'none' }}>
                  {[...new Map(placed.map(p => [p.itemId, p])).values()].slice(0, 6).map(p => (
                    <div key={p.uid} style={{ flexShrink: 0, width: 72, borderRadius: 14, background: '#fff', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                      <div style={{ width: '100%', aspectRatio: '1/1', background: '#EAE7E0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <img
                          src={`/items/${p.itemId}.png`} alt={p.itemId}
                          style={{ width: '62%', height: '62%', objectFit: 'contain' }}
                          onError={e => { (e.currentTarget as HTMLImageElement).style.opacity = '0'; }}
                        />
                      </div>
                      <p style={{ fontSize: 10, fontWeight: 600, color: '#1C1C1E', textAlign: 'center', padding: '5px 4px 7px' }}>
                        {p.itemId}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 아이템 탭 — 3열 그리드 */}
        {tab === '아이템' && (
          placed.length === 0
            ? <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200 }}>
                <p style={{ fontSize: 13, color: '#AEAEB2' }}>아직 배치한 아이템이 없어요</p>
              </div>
            : <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 2, paddingTop: 2 }}>
                {[...new Map(placed.map(p => [p.itemId, p])).values()].map(p => (
                  <div key={p.uid} style={{ cursor: 'pointer' }}>
                    <div style={{ width: '100%', aspectRatio: '1 / 1', background: '#EAE7E0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <img
                        src={`/items/${p.itemId}.png`} alt={p.itemId}
                        style={{ width: '50%', height: '50%', objectFit: 'contain' }}
                        onError={e => { (e.currentTarget as HTMLImageElement).style.opacity = '0'; }}
                      />
                    </div>
                    <div style={{ background: '#fff', padding: '7px 8px 9px', textAlign: 'center' }}>
                      <span style={{ fontSize: 11, fontWeight: 600, color: '#1C1C1E' }}>{p.itemId}</span>
                    </div>
                  </div>
                ))}
              </div>
        )}

        {/* 좋아요 탭 */}
        {tab === '좋아요' && (
          likedRooms.length === 0
            ? <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200 }}>
                <p style={{ fontSize: 13, color: '#AEAEB2' }}>아직 좋아요한 방이 없어요</p>
              </div>
            : <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, paddingTop: 2 }}>
                {likedRooms.map(room => (
                  <div key={room.id} style={{ cursor: 'pointer' }}>
                    <div style={{ width: '100%', aspectRatio: '1 / 1', position: 'relative', overflow: 'hidden', background: '#F0EDE6' }}>
                      <div style={{
                        position: 'absolute', top: 0, left: '50%',
                        transform: 'translateX(-50%) scale(0.36)',
                        transformOrigin: 'top center',
                        width: 520, pointerEvents: 'none',
                      }}>
                        <IsometricRoom readonly showGrid={false} externalItems={room.items} />
                      </div>
                    </div>
                    <div style={{ background: '#fff', padding: '8px 10px 10px' }}>
                      <p style={{ fontSize: 12, fontWeight: 600, color: '#1C1C1E', marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {room.nickname}의 방
                      </p>
                      <p style={{ fontSize: 11, color: '#8E8E93' }}>{room.nickname}</p>
                    </div>
                  </div>
                ))}
              </div>
        )}

      </main>

      <Toolbar />
      {!loading && !user && <NicknameModal onSave={saveNickname} />}
    </div>
  );
}
