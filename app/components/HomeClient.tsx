'use client';
import { useState } from 'react';
import { Plus, Grid3x3, Share2, Check } from 'lucide-react';
import Header from './Header';
import Toolbar from './Toolbar';
import IsometricRoom from './IsometricRoom';
import ItemModal from './ItemModal';
import NicknameModal from './NicknameModal';
import { useNickname } from '../lib/useNickname';
import { useRoom } from './RoomContext';
import { supabase } from '../lib/supabase';

export default function HomeClient() {
  const [modalOpen, setModalOpen] = useState(false);
  const [placingItemId, setPlacingItemId] = useState<string | null>(null);
  const [showGrid, setShowGrid] = useState(true);
  const [shareState, setShareState] = useState<'idle' | 'uploading' | 'done'>('idle');

  const { user, loading, saveNickname } = useNickname();
  const { toDBItems, placed } = useRoom();

  function handleSelectItem(itemId: string) {
    setModalOpen(false);
    setPlacingItemId(itemId);
  }

  async function handleShare() {
    if (!user) return;
    if (placed.length === 0) return;
    setShareState('uploading');

    const items = toDBItems();
    const { error } = await supabase.from('rooms').upsert(
      { user_id: user.id, nickname: user.nickname, items },
      { onConflict: 'user_id' }
    );

    setShareState(error ? 'idle' : 'done');
    if (!error) setTimeout(() => setShareState('idle'), 2500);
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#F0EDE6' }}>
      <Header title="내 방" />

      <main style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '72px 24px 80px',
        overflow: 'hidden',
      }}>
        <div style={{
          transform: 'scale(1.25)',
          transformOrigin: 'center center',
          width: '100%',
        }}>
          <IsometricRoom
            placingItemId={placingItemId}
            onPlaced={() => setPlacingItemId(null)}
            onCancelPlace={() => setPlacingItemId(null)}
            showGrid={showGrid}
          />
        </div>
      </main>

      {/* 그리드 토글 + 아이템 추가 버튼 */}
      <div style={{
        position: 'fixed', top: 64, right: 16,
        display: 'flex', gap: 8, zIndex: 200,
      }}>
        <button
          onClick={() => setShowGrid(g => !g)}
          style={{
            width: 38, height: 38, borderRadius: 12, border: 'none',
            background: showGrid ? '#EDEAE4' : '#1C1C1E',
            boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <Grid3x3 size={18} strokeWidth={2} color={showGrid ? '#6C6C70' : '#fff'} />
        </button>

        {!placingItemId && (
          <button
            onClick={() => setModalOpen(true)}
            style={{
              width: 38, height: 38, borderRadius: 12, border: 'none',
              background: '#3D6B4F',
              boxShadow: '0 2px 8px rgba(61,107,79,0.4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <Plus size={20} strokeWidth={2.5} color="#fff" />
          </button>
        )}
      </div>

      {/* 공유하기 버튼 — 좌하단 */}
      {!placingItemId && placed.length > 0 && (
        <button
          onClick={handleShare}
          disabled={shareState === 'uploading'}
          style={{
            position: 'fixed', bottom: 96, left: 16,
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '10px 18px', borderRadius: 20, border: 'none',
            background: shareState === 'done' ? '#3D6B4F' : '#1C1C1E',
            color: '#fff',
            fontSize: 13, fontWeight: 700,
            boxShadow: '0 4px 16px rgba(0,0,0,0.18)',
            cursor: shareState === 'uploading' ? 'default' : 'pointer',
            zIndex: 200,
            transition: 'background 0.2s',
          }}
        >
          {shareState === 'done'
            ? <><Check size={15} strokeWidth={2.5} /> 공유됨!</>
            : <><Share2 size={15} strokeWidth={2} /> {shareState === 'uploading' ? '업로드 중...' : '공유하기'}</>
          }
        </button>
      )}

      <Toolbar />
      <ItemModal open={modalOpen} onClose={() => setModalOpen(false)} onSelect={handleSelectItem} />
      {!loading && !user && <NicknameModal onSave={saveNickname} />}
    </div>
  );
}
