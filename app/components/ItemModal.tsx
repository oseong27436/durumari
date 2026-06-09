'use client';
import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { X, Search, ArrowLeft, Users, Camera } from 'lucide-react';

const CATEGORIES = ['전체', '가구', '소품', '패션', '음악', '게임', '운동', '펫'];

const ITEMS = [
  // 가구
  { id: 'bed',        label: '침대',      cat: '가구', sub: '가구' },
  { id: 'sofa',       label: '소파',      cat: '가구', sub: '가구' },
  { id: 'desk',       label: '책상',      cat: '가구', sub: '가구' },
  { id: 'chair',      label: '의자',      cat: '가구', sub: '가구' },
  { id: 'shelf',      label: '책장',      cat: '가구', sub: '가구', community: 'book' },
  { id: 'stove',      label: '가스레인지', cat: '가구', sub: '가구' },
  { id: 'mirror',     label: '거울',      cat: '가구', sub: '가구' },
  // 소품
  { id: 'rug-round',  label: '러그(핑크)', cat: '소품', sub: '소품' },
  { id: 'plant',      label: '화분',      cat: '소품', sub: '소품' },
  { id: 'lamp',       label: '조명',      cat: '소품', sub: '소품' },
  { id: 'box',        label: '박스',      cat: '소품', sub: '소품' },
  { id: 'laptop',     label: '노트북',    cat: '소품', sub: '소품' },
  { id: 'clock',      label: '시계',      cat: '소품', sub: '소품' },
  { id: 'coins',      label: '동전',      cat: '소품', sub: '소품' },
  { id: 'coffee',     label: '커피',      cat: '소품', sub: '소품' },
  { id: 'pawprint',   label: '발자국',    cat: '소품', sub: '소품', community: 'pet' },
  // 패션
  { id: 'boots',      label: '부츠',      cat: '패션', sub: '패션', community: 'fashion' },
  // 음악
  { id: 'guitar',     label: '기타',      cat: '음악', sub: '음악', community: 'music' },
  { id: 'piano',      label: '피아노',    cat: '음악', sub: '음악', community: 'music' },
  { id: 'guitar-amp', label: '기타+앰프', cat: '음악', sub: '음악', community: 'music' },
  { id: 'headphones', label: '헤드폰',    cat: '음악', sub: '음악', community: 'music' },
  { id: 'airpods',    label: '에어팟',    cat: '음악', sub: '음악', community: 'music' },
  // 게임
  { id: 'console',    label: '게임기',    cat: '게임', sub: '게임', community: 'game' },
  { id: 'gameboy',    label: '게임보이',  cat: '게임', sub: '게임', community: 'game' },
  // 운동
  { id: 'barbell',    label: '바벨',      cat: '운동', sub: '운동', community: 'fitness' },
  { id: 'bench',      label: '운동벤치',  cat: '운동', sub: '운동', community: 'fitness' },
  { id: 'kettlebell', label: '케틀벨',    cat: '운동', sub: '운동', community: 'fitness' },
  { id: 'soccer',     label: '축구공',    cat: '운동', sub: '운동', community: 'fitness' },
  // 펫
  { id: 'dog',        label: '강아지',    cat: '펫',   sub: '펫',   community: 'pet' },
  { id: 'cat',        label: '고양이',    cat: '펫',   sub: '펫',   community: 'pet' },
  { id: 'bone',       label: '뼈다귀',    cat: '펫',   sub: '펫',   community: 'pet' },
];

interface Props {
  open: boolean;
  onClose: () => void;
  onSelect: (itemId: string) => void;
}

export default function ItemModal({ open, onClose, onSelect }: Props) {
  const [tab, setTab] = useState('전체');
  const [query, setQuery] = useState('');
  const [detail, setDetail] = useState<string | null>(null);
  const [cameraPhoto, setCameraPhoto] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  if (!open) return null;

  function handleCameraClick() {
    fileInputRef.current?.click();
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      setCameraPhoto(ev.target?.result as string);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }

  const detailItem = detail ? ITEMS.find(i => i.id === detail) : null;

  const visible = ITEMS.filter(i => {
    const matchCat = tab === '전체' || i.cat === tab;
    const matchQ = !query || i.label.includes(query);
    return matchCat && matchQ;
  });

  function handlePlace() {
    if (detail) {
      onSelect(detail);
      setDetail(null);
      setQuery('');
    }
  }

  function handleClose() {
    setDetail(null);
    setQuery('');
    onClose();
  }

  return (
    <>
      {/* 딤 배경 */}
      <div
        onClick={cameraPhoto ? undefined : handleClose}
        style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,0.45)',
          zIndex: 300,
          backdropFilter: 'blur(2px)',
          WebkitBackdropFilter: 'blur(2px)',
        }}
      />

      {/* 바텀 시트 */}
      <div
        style={{
          position: 'fixed', bottom: 0, left: 0, right: 0,
          background: '#F7F5F1',
          borderRadius: '24px 24px 0 0',
          zIndex: 301,
          height: '88vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 -8px 40px rgba(0,0,0,0.16)',
          overflow: 'hidden',
        }}
      >
        {/* 핸들바 */}
        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 12, paddingBottom: 4, flexShrink: 0 }}>
          <div style={{ width: 36, height: 4, borderRadius: 2, background: '#D1CEC9' }} />
        </div>

        {detailItem ? (
          /* ── 상세 뷰 ── */
          <>
            {/* 헤더 */}
            <div style={{
              display: 'flex', alignItems: 'center',
              padding: '8px 16px 12px',
              flexShrink: 0,
            }}>
              <button
                onClick={() => setDetail(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, marginLeft: -6, color: '#1C1C1E', display: 'flex' }}
              >
                <ArrowLeft size={20} strokeWidth={2} />
              </button>
              <span style={{ fontSize: 16, fontWeight: 700, color: '#1C1C1E', marginLeft: 8, letterSpacing: -0.3 }}>
                아이템 상세
              </span>
              <button
                onClick={handleClose}
                style={{ marginLeft: 'auto', background: '#EBEBEB', border: 'none', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#666' }}
              >
                <X size={14} strokeWidth={2.5} />
              </button>
            </div>

            {/* 상세 콘텐츠 */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '0 20px' }}>
              {/* 아이템 이미지 */}
              <div style={{
                width: '100%',
                aspectRatio: '1 / 1',
                borderRadius: 20,
                background: '#EAE7E0',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: 20,
                overflow: 'hidden',
              }}>
                <img
                  src={`/items/${detailItem.id}.png`}
                  alt={detailItem.label}
                  style={{ width: '60%', height: '60%', objectFit: 'contain' }}
                  onError={e => { (e.currentTarget as HTMLImageElement).style.opacity = '0'; }}
                />
              </div>

              {/* 태그 */}
              <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
                <span style={{
                  fontSize: 11, fontWeight: 600, color: '#3D6B4F',
                  background: 'rgba(61,107,79,0.1)',
                  padding: '3px 10px', borderRadius: 20,
                }}>
                  {detailItem.cat}
                </span>
                {detailItem.community && (
                  <span style={{
                    fontSize: 11, fontWeight: 600, color: '#8B6914',
                    background: 'rgba(139,105,20,0.1)',
                    padding: '3px 10px', borderRadius: 20,
                  }}>
                    커뮤니티 있음
                  </span>
                )}
              </div>

              {/* 이름 */}
              <h2 style={{ fontSize: 22, fontWeight: 800, color: '#1C1C1E', marginBottom: 6, letterSpacing: -0.5 }}>
                {detailItem.label}
              </h2>
              <p style={{ fontSize: 14, color: '#8E8E93', marginBottom: 24 }}>
                {detailItem.sub} · 아이템
              </p>

              {/* 커뮤니티 링크 */}
              {detailItem.community && (
                <button
                  onClick={() => { handleClose(); router.push(`/community?c=${detailItem.community}`); }}
                  style={{
                    width: '100%',
                    padding: '14px 20px',
                    borderRadius: 14,
                    border: '1.5px solid rgba(61,107,79,0.3)',
                    background: 'rgba(61,107,79,0.05)',
                    display: 'flex', alignItems: 'center', gap: 10,
                    cursor: 'pointer', marginBottom: 12,
                  }}
                >
                  <Users size={18} strokeWidth={1.8} color="#3D6B4F" />
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#3D6B4F' }}>커뮤니티 보기</div>
                    <div style={{ fontSize: 11, color: '#6C9E7E' }}>이 아이템의 이야기를 나눠보세요</div>
                  </div>
                </button>
              )}
            </div>

            {/* 방에 놓기 버튼 */}
            <div style={{ padding: '12px 20px 32px', flexShrink: 0 }}>
              <button
                onClick={handlePlace}
                style={{
                  width: '100%',
                  padding: '16px',
                  borderRadius: 16,
                  border: 'none',
                  background: '#1C1C1E',
                  color: '#fff',
                  fontSize: 16,
                  fontWeight: 700,
                  cursor: 'pointer',
                  letterSpacing: -0.3,
                }}
              >
                방에 놓기
              </button>
            </div>
          </>
        ) : (
          /* ── 목록 뷰 ── */
          <>
            {/* 헤더 */}
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '8px 20px 12px',
              flexShrink: 0,
            }}>
              <span style={{ fontSize: 17, fontWeight: 700, color: '#1C1C1E', letterSpacing: -0.3 }}>아이템 추가</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  onClick={handleCameraClick}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 5,
                    padding: '6px 12px', borderRadius: 20,
                    border: 'none', background: '#1C1C1E',
                    color: '#fff', fontSize: 12, fontWeight: 600,
                    cursor: 'pointer', letterSpacing: -0.2,
                  }}
                >
                  <Camera size={13} strokeWidth={2} />
                  직접 추가
                </button>
                <button
                  onClick={handleClose}
                  style={{ background: '#EBEBEB', border: 'none', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#666' }}
                >
                  <X size={14} strokeWidth={2.5} />
                </button>
              </div>
            </div>

            {/* 숨겨진 카메라 input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />

            {/* 검색 */}
            <div style={{ padding: '0 16px 12px', flexShrink: 0 }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 8,
                background: '#EDEAE4',
                borderRadius: 12,
                padding: '10px 14px',
              }}>
                <Search size={16} strokeWidth={2} color="#9C9890" />
                <input
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="아이템을 검색해보세요"
                  style={{
                    flex: 1, border: 'none', background: 'transparent',
                    fontSize: 14, color: '#1C1C1E', outline: 'none',
                  }}
                />
              </div>
            </div>

            {/* 카테고리 */}
            <div style={{ display: 'flex', gap: 6, padding: '0 16px 14px', overflowX: 'auto', flexShrink: 0, scrollbarWidth: 'none' }}>
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setTab(cat)}
                  style={{
                    padding: '7px 16px',
                    borderRadius: 20,
                    border: 'none',
                    background: tab === cat ? '#1C1C1E' : '#EDEAE4',
                    color: tab === cat ? '#fff' : '#6C6C70',
                    fontWeight: tab === cat ? 600 : 400,
                    fontSize: 13,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                    transition: 'all 0.15s',
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* 아이템 그리드 */}
            <div style={{ flex: 1, overflowY: 'auto' }}>
            <div style={{
              padding: '0 16px 32px',
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 10,
            }}>
              {visible.map(item => (
                <div
                  key={item.id}
                  onClick={() => setDetail(item.id)}
                  style={{
                    borderRadius: 16,
                    border: '1.5px solid transparent',
                    background: '#fff',
                    cursor: 'pointer',
                    overflow: 'hidden',
                    boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
                    transition: 'all 0.12s',
                  }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLElement).style.borderColor = '#3D6B4F';
                    (e.currentTarget as HTMLElement).style.transform = 'scale(1.03)';
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLElement).style.borderColor = 'transparent';
                    (e.currentTarget as HTMLElement).style.transform = '';
                  }}
                >
                  {/* 이미지 영역 */}
                  <div style={{ position: 'relative', width: '100%', paddingBottom: '100%', background: '#EAE7E0' }}>
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <img
                        src={`/items/${item.id}.png`}
                        alt={item.label}
                        style={{ width: '65%', height: '65%', objectFit: 'contain' }}
                        onError={e => { (e.currentTarget as HTMLImageElement).style.opacity = '0'; }}
                      />
                      {item.community && (
                        <div style={{
                          position: 'absolute', top: 6, right: 6,
                          width: 18, height: 18, borderRadius: '50%',
                          background: 'rgba(61,107,79,0.85)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                          <Users size={10} strokeWidth={2} color="#fff" />
                        </div>
                      )}
                    </div>
                  </div>
                  {/* 레이블 */}
                  <div style={{ padding: '8px 8px 10px' }}>
                    <span style={{ fontSize: 12, color: '#1C1C1E', fontWeight: 600, display: 'block', textAlign: 'center' }}>
                      {item.label}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            </div>
          </>
        )}
      </div>

      {/* 카메라 촬영 결과 오버레이 */}
      {cameraPhoto && (
        <div style={{
          position: 'fixed', inset: 0,
          zIndex: 400,
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          background: '#000',
        }}>
          {/* 촬영된 이미지 (어둡게) */}
          <img
            src={cameraPhoto}
            alt="촬영된 이미지"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.35 }}
          />

          {/* 로딩 스피너 */}
          <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
            <div style={{
              width: 64, height: 64, borderRadius: '50%',
              border: '4px solid rgba(255,255,255,0.15)',
              borderTop: '4px solid #fff',
              animation: 'spin 0.9s linear infinite',
            }} />
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontSize: 28, fontWeight: 800, color: '#fff', letterSpacing: -0.5, marginBottom: 8 }}>
                미구현
              </p>
              <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', letterSpacing: -0.2 }}>
                아이템 인식 기능은 준비 중이에요
              </p>
            </div>
          </div>

          {/* 닫기 */}
          <button
            onClick={() => setCameraPhoto(null)}
            style={{
              position: 'absolute', bottom: 60,
              padding: '14px 40px', borderRadius: 20,
              border: '1.5px solid rgba(255,255,255,0.3)',
              background: 'rgba(255,255,255,0.1)',
              color: '#fff', fontSize: 15, fontWeight: 600,
              cursor: 'pointer', backdropFilter: 'blur(8px)',
            }}
          >
            닫기
          </button>

          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}
    </>
  );
}
