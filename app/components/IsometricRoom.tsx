'use client';
import { useState, useEffect } from 'react';
import { RotateCw, X, Move, Trash2, Users } from 'lucide-react';
import Link from 'next/link';
import { useRoom, PlacedItem } from './RoomContext';

/* ── isometric math ── */
const G = 8;
const CX = 250, CY = 455;
const AX = 24.125, AY = -14.375;
const BX = -24.5,  BY = -14.375;
const ZY = -25;

const ptStr = (c: number, r: number, z = 0) =>
  `${CX+c*AX+r*BX},${CY+c*AY+r*BY+z*ZY}`;
const px = (c: number, r: number, z = 0) => CX + c*AX + r*BX;
const py = (c: number, r: number, z = 0) => CY + c*AY + r*BY + z*ZY;

/* ── colors ── */
const FLOOR_STROKE = 'rgba(80,60,30,0.35)';
const WALL_STROKE  = 'rgba(80,60,30,0.25)';
const EDGE_STROKE  = 'rgba(80,60,30,0.6)';

/* ── item catalog ──
   dir 0 = 오른쪽 바라봄  →  /items/{id}.png 그대로
   dir 1 = 왼쪽 바라봄   →  /items/{id}.png 좌우 반전
*/
type Dir = 0 | 1;

interface ItemDef {
  label: string;
  w: number; d: number;
  sw: number; sh: number;
  ax: number;
  color: string;
  community?: string; // 연결할 커뮤니티 경로
}

const ITEM_DEFS: Record<string, ItemDef> = {
  // 가구
  desk:      { label: '책상',     w:1, d:2, sw:97,  sh:90,  ax:0.67, color:'#C8B898' },
  bed:       { label: '침대',     w:3, d:4, sw:165, sh:125, ax:0.58, color:'#A8B8C8' },
  sofa:      { label: '소파',     w:3, d:2, sw:122, sh:102, ax:0.40, color:'#D8D0C8' },
  chair:     { label: '의자',     w:1, d:1, sw:62,  sh:78,  ax:0.5,  color:'#D0C8C8' },
  shelf:     { label: '책장',     w:1, d:2, sw:95,  sh:155, ax:0.67, color:'#C8B898', community:'book' },
  stove:     { label: '가스레인지', w:2, d:2, sw:97,  sh:95,  ax:0.5,  color:'#B0B0B0' },
  // 소품
  'rug-round':{ label: '러그(핑크)', w:2, d:3, sw:128, sh:68,  ax:0.60, color:'#D8A8A8' },
  plant:     { label: '화분',     w:1, d:1, sw:52,  sh:78,  ax:0.5,  color:'#98B898' },
  lamp:      { label: '조명',     w:1, d:1, sw:42,  sh:92,  ax:0.5,  color:'#E8D898' },
  // 패션
  boots:     { label: '부츠',     w:1, d:1, sw:50,  sh:80,  ax:0.5,  color:'#F4A0B0', community:'fashion' },
  // 소품 신규
  box:       { label: '박스',     w:1, d:1, sw:58,  sh:55,  ax:0.5,  color:'#D4C4A8' },
  laptop:    { label: '노트북',   w:1, d:1, sw:65,  sh:52,  ax:0.5,  color:'#C8C8C8' },
  clock:     { label: '시계',     w:1, d:1, sw:52,  sh:58,  ax:0.5,  color:'#E85050' },
  coins:     { label: '동전',     w:1, d:1, sw:55,  sh:45,  ax:0.5,  color:'#E8D070' },
  coffee:    { label: '커피',     w:1, d:1, sw:48,  sh:58,  ax:0.5,  color:'#C8A888' },
  mirror:    { label: '거울',     w:2, d:1, sw:85,  sh:210, ax:0.34, color:'#C8E0E8' },
  pawprint:  { label: '발자국',   w:2, d:2, sw:75,  sh:45,  ax:0.5,  color:'#909098', community:'pet' },
  // 음악
  guitar:    { label: '기타',     w:2, d:1, sw:145, sh:295, ax:0.34, color:'#E8C870', community:'music' },
  headphones:{ label: '헤드폰',   w:2, d:2, sw:92,  sh:78,  ax:0.5,  color:'#3A3050', community:'music' },
  airpods:   { label: '에어팟',   w:1, d:2, sw:65,  sh:65,  ax:0.67, color:'#F0F0F0', community:'music' },
  piano:     { label: '피아노',   w:3, d:2, sw:125, sh:125, ax:0.39, color:'#E8D898', community:'music' },
  'guitar-amp':{ label: '기타+앰프', w:1, d:2, sw:105, sh:105, ax:0.67, color:'#98C890', community:'music' },
  // 게임
  console:   { label: '게임기',   w:1, d:2, sw:68,  sh:78,  ax:0.67, color:'#E84040', community:'game' },
  gameboy:   { label: '게임보이', w:3, d:2, sw:122, sh:105, ax:0.40, color:'#E8C830', community:'game' },
  // 운동
  barbell:   { label: '바벨',    w:2, d:3, sw:115, sh:72,  ax:0.60, color:'#484848', community:'fitness' },
  bench:     { label: '운동벤치', w:2, d:3, sw:115, sh:98,  ax:0.60, color:'#5080A0', community:'fitness' },
  kettlebell:{ label: '케틀벨',  w:2, d:2, sw:78,  sh:82,  ax:0.5,  color:'#282828', community:'fitness' },
  soccer:    { label: '축구공',  w:2, d:2, sw:78,  sh:72,  ax:0.5,  color:'#E0E0E0', community:'fitness' },
  // 펫
  dog:       { label: '강아지',  w:1, d:1, sw:65,  sh:68,  ax:0.5,  color:'#F8F8F0', community:'pet' },
  cat:       { label: '고양이',  w:1, d:1, sw:58,  sh:62,  ax:0.5,  color:'#202020', community:'pet' },
  bone:      { label: '뼈다귀',  w:1, d:1, sw:62,  sh:38,  ax:0.5,  color:'#E84030', community:'pet' },
};

let uidCtr = 0;

/* ── props ── */
interface Props {
  placingItemId?: string | null;
  onPlaced?: () => void;
  onCancelPlace?: () => void;
  readonly?: boolean;
  showGrid?: boolean;
  externalItems?: import('./RoomContext').PlacedItem[];
}

export default function IsometricRoom({ placingItemId = null, onPlaced = () => {}, onCancelPlace = () => {}, readonly = false, showGrid = true, externalItems }: Props) {
  const { placed: ctxPlaced, setPlaced } = useRoom();
  const placed = externalItems ?? ctxPlaced;
  const [hovered, setHovered] = useState<{ face: string; c: number; r: number } | null>(null);
  const [dir, setDir] = useState<Dir>(0);
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [movingUid, setMovingUid] = useState<string | null>(null);

  // 새 아이템 배치 시작 → 기존 선택 해제, 방향 초기화
  useEffect(() => {
    if (placingItemId) {
      setSelectedUid(null);
      setMovingUid(null);
      setDir(0);
    }
  }, [placingItemId]);

  // 이동 시작 → 방향을 해당 아이템 방향으로 설정
  useEffect(() => {
    if (movingUid) {
      const item = placed.find(p => p.uid === movingUid);
      if (item) setDir(item.dir);
    }
  }, [movingUid]);

  // 키보드: R = 방향전환, Esc = 취소
  useEffect(() => {
    const inCursorMode = placingItemId || movingUid;
    if (!inCursorMode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'r' || e.key === 'R') setDir(d => (d === 0 ? 1 : 0));
      if (e.key === 'Escape') {
        if (movingUid) { setMovingUid(null); setSelectedUid(movingUid); }
        else onCancelPlace();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [placingItemId, movingUid, onCancelPlace]);

  // Esc로 선택 해제
  useEffect(() => {
    if (placingItemId || movingUid) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedUid(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [placingItemId, movingUid]);

  function handleTileClick(c: number, r: number) {
    if (readonly) return;
    if (placingItemId) {
      setPlaced(prev => [...prev, { uid: `i${++uidCtr}`, itemId: placingItemId, c, r, dir }]);
      onPlaced();
    } else if (movingUid) {
      const uid = movingUid;
      setPlaced(prev => prev.map(item => item.uid === uid ? { ...item, c, r, dir } : item));
      setMovingUid(null);
      setSelectedUid(uid);
    } else {
      setSelectedUid(null);
    }
  }

  function handleRotateSelected() {
    if (!selectedUid) return;
    setPlaced(prev => prev.map(item =>
      item.uid === selectedUid ? { ...item, dir: item.dir === 0 ? 1 : 0 } : item
    ));
  }

  function handleMoveSelected() {
    if (!selectedUid) return;
    setMovingUid(selectedUid);
    setSelectedUid(null);
  }

  function handleDeleteSelected() {
    if (!selectedUid) return;
    setPlaced(prev => prev.filter(item => item.uid !== selectedUid));
    setSelectedUid(null);
  }

  const inCursorMode = !!(placingItemId || movingUid);
  const cursorItemId = placingItemId || (movingUid ? placed.find(p => p.uid === movingUid)?.itemId : null);
  const cursorLabel = cursorItemId ? ITEM_DEFS[cursorItemId]?.label : '';

  // painter's algorithm
  const sortedPlaced = [...placed].sort((a, b) => (b.c + b.r) - (a.c + a.r));
  const selectedItem = placed.find(p => p.uid === selectedUid);

  function renderSprite(
    itemId: string, def: ItemDef, itemDir: Dir,
    anchorX: number, anchorY: number,
    opacity?: number
  ) {
    const flip = itemDir === 1;
    return (
      <image
        href={`/items/${itemId}.png`}
        x={anchorX - def.sw * def.ax}
        y={anchorY - def.sh}
        width={def.sw}
        height={def.sh}
        opacity={opacity}
        preserveAspectRatio="xMidYMax meet"
        transform={flip ? `translate(${2 * anchorX}, 0) scale(-1, 1)` : undefined}
        style={{ pointerEvents: 'none' }}
      />
    );
  }

  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: 520, margin: '0 auto' }}>
      <img src="/room.png" alt="내 방" style={{ width: '100%', display: 'block' }} />

      <svg viewBox="0 0 500 500" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>

        {/* ── floor grid ── */}
        {showGrid && Array.from({ length: G+1 }, (_, i) => (
          <g key={`fg-${i}`}>
            <line x1={px(i,0)} y1={py(i,0)} x2={px(i,G)} y2={py(i,G)} stroke={FLOOR_STROKE} strokeWidth="1.2" />
            <line x1={px(0,i)} y1={py(0,i)} x2={px(G,i)} y2={py(G,i)} stroke={FLOOR_STROKE} strokeWidth="1.2" />
          </g>
        ))}

        {/* ── left wall grid ── */}
        {showGrid && Array.from({ length: G+1 }, (_, i) => (
          <g key={`lw-${i}`}>
            <line x1={px(0,G,i)} y1={py(0,G,i)} x2={px(G,G,i)} y2={py(G,G,i)} stroke={WALL_STROKE} strokeWidth="1" />
            <line x1={px(i,G,0)} y1={py(i,G,0)} x2={px(i,G,G)} y2={py(i,G,G)} stroke={WALL_STROKE} strokeWidth="1" />
          </g>
        ))}

        {/* ── right wall grid ── */}
        {showGrid && Array.from({ length: G+1 }, (_, i) => (
          <g key={`rw-${i}`}>
            <line x1={px(G,0,i)} y1={py(G,0,i)} x2={px(G,G,i)} y2={py(G,G,i)} stroke={WALL_STROKE} strokeWidth="1" />
            <line x1={px(G,i,0)} y1={py(G,i,0)} x2={px(G,i,G)} y2={py(G,i,G)} stroke={WALL_STROKE} strokeWidth="1" />
          </g>
        ))}

        {/* ── edge lines ── */}
        {showGrid && <>
          <line x1={px(0,G,0)} y1={py(0,G,0)} x2={px(0,G,G)} y2={py(0,G,G)} stroke={EDGE_STROKE} strokeWidth="1.5" />
          <line x1={px(G,0,0)} y1={py(G,0,0)} x2={px(G,0,G)} y2={py(G,0,G)} stroke={EDGE_STROKE} strokeWidth="1.5" />
          <line x1={px(G,G,0)} y1={py(G,G,0)} x2={px(G,G,G)} y2={py(G,G,G)} stroke={EDGE_STROKE} strokeWidth="1.5" />
        </>}

        {/* ── floor outline ── */}
        {showGrid && <polygon points={`${ptStr(0,0)} ${ptStr(G,0)} ${ptStr(G,G)} ${ptStr(0,G)}`}
          fill="none" stroke={EDGE_STROKE} strokeWidth="1.8" />}

        {/* ── placed items (z-sorted) ── */}
        {sortedPlaced.map(item => {
          if (item.uid === movingUid) return null; // 이동 중인 아이템은 숨김
          const def = ITEM_DEFS[item.itemId];
          if (!def) return null;
          const ew = item.dir === 0 ? def.w : def.d; // effective width (dir 반영)
          const ed = item.dir === 0 ? def.d : def.w; // effective depth (dir 반영)
          const anchorX = px(item.c, item.r);
          const anchorY = py(item.c, item.r);
          const isSelected = item.uid === selectedUid;
          return (
            <g key={item.uid}>
              {/* 발판 틴트 (항상 표시) */}
              {Array.from({ length: ed }, (_, dr) =>
                Array.from({ length: ew }, (_, dc) => (
                  <polygon key={`${item.uid}-fp-${dr}-${dc}`}
                    points={`${ptStr(item.c+dc,item.r+dr)} ${ptStr(item.c+dc+1,item.r+dr)} ${ptStr(item.c+dc+1,item.r+dr+1)} ${ptStr(item.c+dc,item.r+dr+1)}`}
                    fill={def.color + '33'}
                    stroke={def.color + '66'}
                    strokeWidth="1"
                    style={{ pointerEvents: 'none' }}
                  />
                ))
              )}
              {/* 선택 외곽선: 전체 발판을 하나의 다이아몬드로 */}
              {isSelected && (
                <polygon
                  points={`${ptStr(item.c,item.r)} ${ptStr(item.c+ew,item.r)} ${ptStr(item.c+ew,item.r+ed)} ${ptStr(item.c,item.r+ed)}`}
                  fill="rgba(61,107,79,0.10)"
                  stroke="#3D6B4F"
                  strokeWidth="2"
                  strokeDasharray="6,3"
                  style={{ pointerEvents: 'none' }}
                />
              )}
              {renderSprite(item.itemId, def, item.dir, anchorX, anchorY)}
            </g>
          );
        })}

        {/* ── floor hover / click tiles ── */}
        {Array.from({ length: G }, (_, r) =>
          Array.from({ length: G }, (_, c) => {
            const isHov = hovered?.face === 'f' && hovered.c === c && hovered.r === r;
            return (
              <polygon key={`f-${c}-${r}`}
                points={`${ptStr(c,r)} ${ptStr(c+1,r)} ${ptStr(c+1,r+1)} ${ptStr(c,r+1)}`}
                fill={isHov && inCursorMode ? 'rgba(61,107,79,0.35)' : isHov ? 'rgba(180,220,0,0.2)' : 'transparent'}
                stroke={isHov && inCursorMode ? 'rgba(61,107,79,0.9)' : 'none'}
                strokeWidth="1.5"
                onMouseEnter={() => setHovered({ face: 'f', c, r })}
                onMouseLeave={() => setHovered(null)}
                onClick={() => handleTileClick(c, r)}
                style={{ cursor: inCursorMode ? 'crosshair' : 'default' }}
              />
            );
          })
        )}

        {/* ── item click overlays (선택용, floor tile 위에 렌더) ── */}
        {!inCursorMode && sortedPlaced.map(item => {
          const def = ITEM_DEFS[item.itemId];
          if (!def) return null;
          const ew = item.dir === 0 ? def.w : def.d;
          const ed = item.dir === 0 ? def.d : def.w;
          return (
            <g key={`sel-${item.uid}`}>
              {Array.from({ length: ed }, (_, dr) =>
                Array.from({ length: ew }, (_, dc) => (
                  <polygon key={`${item.uid}-sel-${dr}-${dc}`}
                    points={`${ptStr(item.c+dc,item.r+dr)} ${ptStr(item.c+dc+1,item.r+dr)} ${ptStr(item.c+dc+1,item.r+dr+1)} ${ptStr(item.c+dc,item.r+dr+1)}`}
                    fill="transparent"
                    onClick={(e) => { e.stopPropagation(); setSelectedUid(item.uid); }}
                    style={{ cursor: 'pointer' }}
                  />
                ))
              )}
            </g>
          );
        })}

        {/* ── placement preview ── */}
        {inCursorMode && cursorItemId && hovered?.face === 'f' && (() => {
          const def = ITEM_DEFS[cursorItemId];
          if (!def) return null;
          const ew = dir === 0 ? def.w : def.d;
          const ed = dir === 0 ? def.d : def.w;
          return (
            <>
              {Array.from({ length: ed }, (_, dr) =>
                Array.from({ length: ew }, (_, dc) => (
                  <polygon key={`prev-${dr}-${dc}`}
                    points={`${ptStr(hovered.c+dc,hovered.r+dr)} ${ptStr(hovered.c+dc+1,hovered.r+dr)} ${ptStr(hovered.c+dc+1,hovered.r+dr+1)} ${ptStr(hovered.c+dc,hovered.r+dr+1)}`}
                    fill={def.color + '44'}
                    stroke={def.color + '99'}
                    strokeWidth="1.2"
                    style={{ pointerEvents: 'none' }}
                  />
                ))
              )}
              {renderSprite(cursorItemId, def, dir,
                px(hovered.c, hovered.r), py(hovered.c, hovered.r), 0.72)}
            </>
          );
        })()}

        {/* ── wall hover tiles (idle 상태만) ── */}
        {!inCursorMode && !selectedUid && (
          <>
            {Array.from({ length: G }, (_, z) =>
              Array.from({ length: G }, (_, c) => (
                <polygon key={`lw-${c}-${z}`}
                  points={`${ptStr(c,G,z)} ${ptStr(c+1,G,z)} ${ptStr(c+1,G,z+1)} ${ptStr(c,G,z+1)}`}
                  fill={hovered?.face==='lw'&&hovered.c===c&&hovered.r===z ? 'rgba(180,220,0,0.2)' : 'transparent'}
                  onMouseEnter={() => setHovered({ face: 'lw', c, r: z })}
                  onMouseLeave={() => setHovered(null)}
                  style={{ cursor: 'pointer' }}
                />
              ))
            )}
            {Array.from({ length: G }, (_, z) =>
              Array.from({ length: G }, (_, r) => (
                <polygon key={`rw-${r}-${z}`}
                  points={`${ptStr(G,r,z)} ${ptStr(G,r+1,z)} ${ptStr(G,r+1,z+1)} ${ptStr(G,r,z+1)}`}
                  fill={hovered?.face==='rw'&&hovered.c===r&&hovered.r===z ? 'rgba(180,220,0,0.2)' : 'transparent'}
                  onMouseEnter={() => setHovered({ face: 'rw', c: r, r: z })}
                  onMouseLeave={() => setHovered(null)}
                  style={{ cursor: 'pointer' }}
                />
              ))
            )}
          </>
        )}
      </svg>

      {/* ── 배치/이동 HUD ── */}
      {inCursorMode && (
        <div style={{
          position: 'absolute', bottom: 14, left: '50%', transform: 'translateX(-50%)',
          display: 'flex', alignItems: 'center', gap: 8,
          background: 'rgba(20,20,22,0.88)', backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)', borderRadius: 22,
          padding: '7px 14px', border: '1px solid rgba(255,255,255,0.1)', whiteSpace: 'nowrap',
        }}>
          <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.85)', fontWeight: 500 }}>{cursorLabel}</span>
          <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>
            {movingUid ? '이동할 위치 선택' : '배치 위치 선택'}
          </span>
          <div style={{ width: 1, height: 18, background: 'rgba(255,255,255,0.15)' }} />
          <button onClick={() => setDir(d => (d === 0 ? 1 : 0))}
            style={{ width:30, height:30, borderRadius:9, border:'none', background:'rgba(255,255,255,0.1)', color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}
            title="방향 전환 (R키)">
            <RotateCw size={14} strokeWidth={2.2} />
          </button>
          <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', minWidth: 16, textAlign: 'center' }}>
            {dir === 0 ? '→' : '←'}
          </span>
          <div style={{ width: 1, height: 18, background: 'rgba(255,255,255,0.15)' }} />
          <button
            onClick={() => { if (movingUid) { setMovingUid(null); setSelectedUid(movingUid); } else onCancelPlace(); }}
            style={{ width:30, height:30, borderRadius:9, border:'none', background:'rgba(255,255,255,0.1)', color:'rgba(255,255,255,0.6)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}
            title="취소 (Esc)">
            <X size={14} strokeWidth={2.2} />
          </button>
        </div>
      )}

      {/* ── 선택 편집 HUD ── */}
      {selectedUid && selectedItem && !inCursorMode && (
        <div style={{
          position: 'absolute', bottom: 14, left: '50%', transform: 'translateX(-50%)',
          display: 'flex', alignItems: 'center', gap: 8,
          background: 'rgba(20,20,22,0.88)', backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)', borderRadius: 22,
          padding: '7px 14px', border: '1px solid rgba(255,255,255,0.1)', whiteSpace: 'nowrap',
        }}>
          <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.85)', fontWeight: 500 }}>
            {ITEM_DEFS[selectedItem.itemId]?.label}
          </span>
          <div style={{ width: 1, height: 18, background: 'rgba(255,255,255,0.15)' }} />

          {/* 커뮤니티 버튼 (해당 아이템에 community 있을 때만) */}
          {ITEM_DEFS[selectedItem.itemId]?.community && (
            <Link
              href={`/community?c=${ITEM_DEFS[selectedItem.itemId].community}`}
              style={{
                width: 30, height: 30, borderRadius: 9,
                background: 'rgba(61,107,79,0.3)',
                color: '#7ED4A0',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                textDecoration: 'none',
              }}
              title="커뮤니티 보기"
            >
              <Users size={14} strokeWidth={2.2} />
            </Link>
          )}

          {/* 방향전환 */}
          <button onClick={handleRotateSelected}
            style={{ width:30, height:30, borderRadius:9, border:'none', background:'rgba(255,255,255,0.1)', color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}
            title="방향 전환">
            <RotateCw size={14} strokeWidth={2.2} />
          </button>

          {/* 이동 */}
          <button onClick={handleMoveSelected}
            style={{ width:30, height:30, borderRadius:9, border:'none', background:'rgba(255,255,255,0.1)', color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}
            title="이동">
            <Move size={14} strokeWidth={2.2} />
          </button>

          {/* 삭제 */}
          <button onClick={handleDeleteSelected}
            style={{ width:30, height:30, borderRadius:9, border:'none', background:'rgba(255,60,60,0.2)', color:'#FF6B6B', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}
            title="삭제">
            <Trash2 size={14} strokeWidth={2.2} />
          </button>

          <div style={{ width: 1, height: 18, background: 'rgba(255,255,255,0.15)' }} />

          {/* 선택 해제 */}
          <button onClick={() => setSelectedUid(null)}
            style={{ width:30, height:30, borderRadius:9, border:'none', background:'rgba(255,255,255,0.1)', color:'rgba(255,255,255,0.5)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
            <X size={14} strokeWidth={2.2} />
          </button>
        </div>
      )}
    </div>
  );
}
