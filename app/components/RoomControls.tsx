'use client';
import { useState } from 'react';
import { Plus, X, BookOpen, Shirt } from 'lucide-react';

const ITEMS = {
  '가구': [
    { id: 'desk',     label: '책상',   emoji: '🪑' },
    { id: 'bed',      label: '침대',   emoji: '🛏️' },
    { id: 'shelf',    label: '책장',   emoji: '📚' },
    { id: 'plant',    label: '화분',   emoji: '🪴' },
    { id: 'lamp',     label: '조명',   emoji: '💡' },
    { id: 'table',    label: '테이블', emoji: '🍽️' },
  ],
  '책': [
    { id: 'book-hp',  label: '해리포터',       emoji: '📗' },
    { id: 'book-lp',  label: '어린왕자',       emoji: '📘' },
    { id: 'book-1',   label: '소설 A',         emoji: '📙' },
    { id: 'book-2',   label: '소설 B',         emoji: '📕' },
  ],
  '옷': [
    { id: 'shoes',    label: '흰 운동화', emoji: '👟' },
    { id: 'beanie',   label: '비니',      emoji: '🧢' },
    { id: 'jacket',   label: '자켓',      emoji: '🧥' },
    { id: 'bag',      label: '가방',      emoji: '👜' },
  ],
};

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  '가구': <span style={{ fontSize: 16 }}>🛋️</span>,
  '책':  <BookOpen size={16} />,
  '옷':  <Shirt size={16} />,
};

export default function RoomControls() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState('가구');

  return (
    <>
      {/* 플로팅 추가 버튼 */}
      <button
        onClick={() => setOpen(true)}
        style={{
          position: 'fixed',
          bottom: 76,
          right: 20,
          width: 52,
          height: 52,
          borderRadius: '50%',
          border: '2px solid #a0c800',
          background: 'linear-gradient(135deg, #c8f000, #a0c800)',
          boxShadow: '0 4px 0 #7aaa00, 0 6px 16px rgba(160,200,0,0.4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          zIndex: 200,
          transition: 'transform 0.1s, box-shadow 0.1s',
        }}
        onMouseDown={e => (e.currentTarget.style.transform = 'translateY(3px)', e.currentTarget.style.boxShadow = '0 1px 0 #7aaa00, 0 2px 8px rgba(160,200,0,0.3)')}
        onMouseUp={e => (e.currentTarget.style.transform = '', e.currentTarget.style.boxShadow = '0 4px 0 #7aaa00, 0 6px 16px rgba(160,200,0,0.4)')}
        onMouseLeave={e => (e.currentTarget.style.transform = '', e.currentTarget.style.boxShadow = '0 4px 0 #7aaa00, 0 6px 16px rgba(160,200,0,0.4)')}
      >
        <Plus size={26} strokeWidth={3} color="#2a4000" />
      </button>

      {/* 모달 오버레이 */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(0,0,0,0.45)',
            zIndex: 300,
            display: 'flex',
            alignItems: 'flex-end',
          }}
        >
          {/* 바텀 시트 */}
          <div
            onClick={e => e.stopPropagation()}
            style={{
              width: '100%',
              background: '#fff',
              borderRadius: '20px 20px 0 0',
              padding: '0 0 24px',
              maxHeight: '70vh',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 -4px 24px rgba(0,0,0,0.12)',
            }}
          >
            {/* 핸들 + 헤더 */}
            <div style={{ padding: '12px 20px 0', textAlign: 'center' }}>
              <div style={{ width: 36, height: 4, borderRadius: 2, background: '#e0e0e0', margin: '0 auto 12px' }} />
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <span style={{ fontSize: 16, fontWeight: 700, color: '#1a1a1a' }}>아이템 추가</span>
                <button onClick={() => setOpen(false)} style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#999', padding: 4 }}>
                  <X size={22} />
                </button>
              </div>
            </div>

            {/* 카테고리 탭 */}
            <div style={{ display: 'flex', gap: 8, padding: '0 20px 16px', borderBottom: '1px solid #f0f0f0' }}>
              {Object.keys(ITEMS).map(cat => (
                <button
                  key={cat}
                  onClick={() => setTab(cat)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 5,
                    padding: '7px 14px',
                    borderRadius: 20,
                    border: tab === cat ? '2px solid #a0c800' : '2px solid #e8e8e8',
                    background: tab === cat ? 'linear-gradient(135deg, #c8f000, #a0c800)' : '#fafafa',
                    color: tab === cat ? '#2a4000' : '#888',
                    fontWeight: tab === cat ? 700 : 400,
                    fontSize: 13,
                    cursor: 'pointer',
                  }}
                >
                  {CATEGORY_ICONS[cat]}
                  {cat}
                </button>
              ))}
            </div>

            {/* 아이템 그리드 */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: 12,
              padding: '16px 20px',
              overflowY: 'auto',
            }}>
              {ITEMS[tab as keyof typeof ITEMS].map(item => (
                <button
                  key={item.id}
                  onClick={() => setOpen(false)}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 6,
                    padding: '14px 8px',
                    borderRadius: 14,
                    border: '2px solid #f0f0f0',
                    background: '#fafafa',
                    cursor: 'pointer',
                    transition: 'all 0.1s',
                  }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLElement).style.borderColor = '#a0c800';
                    (e.currentTarget as HTMLElement).style.background = '#f5ffe0';
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLElement).style.borderColor = '#f0f0f0';
                    (e.currentTarget as HTMLElement).style.background = '#fafafa';
                  }}
                >
                  <span style={{ fontSize: 32 }}>{item.emoji}</span>
                  <span style={{ fontSize: 11, color: '#555', fontWeight: 500, textAlign: 'center' }}>{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
