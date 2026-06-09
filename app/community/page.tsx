'use client';
import { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Users, Heart, ArrowLeft, Send, MoreVertical, Pencil, Trash2 } from 'lucide-react';
import Toolbar from '../components/Toolbar';
import LogoLink from '../components/LogoLink';
import { supabase } from '../lib/supabase';

const COMMUNITIES = [
  { id: 'music',   label: '음악', bg: '#EAE8F6', accent: '#4A3A8B', preview: '레코드, 기타, 스피커... 음악 방 모여라 🎵' },
  { id: 'game',    label: '게임', bg: '#E8EAF6', accent: '#3A4A8B', preview: '게이밍 셋업을 방으로 옮겨봐요 🎮' },
  { id: 'fitness', label: '운동', bg: '#F0EDEA', accent: '#7A5A3A', preview: '홈짐 방 인테리어 공유해요 💪' },
  { id: 'pet',     label: '펫',  bg: '#F0EEE8', accent: '#7A6A3A', preview: '내 방에 반려동물도 함께 🐾' },
  { id: 'fashion', label: '패션', bg: '#F6EAEA', accent: '#8B3A3A', preview: '내 방에 내 옷장을 그대로 🧥' },
  { id: 'book',    label: '책',  bg: '#E8F2EA', accent: '#3A7A4A', preview: '요즘 읽고 있는 책 방에 같이 꾸며요 📚' },
];

type Post = { id: string; author: string; content: string; likes: number; created_at: string };

function timeAgo(iso: string) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return '방금 전';
  if (diff < 3600) return `${Math.floor(diff / 60)}분 전`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}시간 전`;
  return `${Math.floor(diff / 86400)}일 전`;
}

function CommunityDetail({ communityId, onBack }: { communityId: string; onBack: () => void }) {
  const community = COMMUNITIES.find(c => c.id === communityId)!;
  const [posts, setPosts] = useState<Post[]>([]);
  const [postCount, setPostCount] = useState(0);
  const [input, setInput] = useState('');
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [submitting, setSubmitting] = useState(false);
  const [menuPostId, setMenuPostId] = useState<string | null>(null);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editInput, setEditInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  const nickname = typeof window !== 'undefined'
    ? (JSON.parse(localStorage.getItem('durumari_user') ?? 'null')?.nickname ?? null)
    : null;

  useEffect(() => {
    fetchPosts();
    const channel = supabase
      .channel(`posts:${communityId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'posts', filter: `community_id=eq.${communityId}` },
        payload => { setPosts(prev => [payload.new as Post, ...prev]); setPostCount(n => n + 1); }
      )
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'posts', filter: `community_id=eq.${communityId}` },
        payload => { setPosts(prev => prev.map(p => p.id === (payload.new as Post).id ? payload.new as Post : p)); }
      )
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'posts' },
        payload => { setPosts(prev => prev.filter(p => p.id !== (payload.old as Post).id)); setPostCount(n => Math.max(0, n - 1)); }
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [communityId]);

  async function fetchPosts() {
    const { data, count } = await supabase
      .from('posts').select('*', { count: 'exact' })
      .eq('community_id', communityId)
      .order('created_at', { ascending: false }).limit(50);
    if (data) setPosts(data);
    if (count !== null) setPostCount(count);
  }

  async function handleSubmit() {
    if (!input.trim() || !nickname || submitting) return;
    setSubmitting(true);
    const { error } = await supabase.from('posts').insert({ community_id: communityId, author: nickname, content: input.trim() });
    if (!error) setInput('');
    setSubmitting(false);
  }

  async function handleLikePost(post: Post) {
    if (likedIds.has(post.id)) return;
    setLikedIds(prev => new Set([...prev, post.id]));
    setPosts(prev => prev.map(p => p.id === post.id ? { ...p, likes: p.likes + 1 } : p));
    await supabase.from('posts').update({ likes: post.likes + 1 }).eq('id', post.id);
  }

  async function handleDelete(postId: string) {
    setMenuPostId(null);
    await supabase.from('posts').delete().eq('id', postId);
    setPosts(prev => prev.filter(p => p.id !== postId));
    setPostCount(n => Math.max(0, n - 1));
  }

  function startEdit(post: Post) {
    setMenuPostId(null);
    setEditingPostId(post.id);
    setEditInput(post.content);
  }

  async function handleEditSave(postId: string) {
    if (!editInput.trim()) return;
    await supabase.from('posts').update({ content: editInput.trim() }).eq('id', postId);
    setPosts(prev => prev.map(p => p.id === postId ? { ...p, content: editInput.trim() } : p));
    setEditingPostId(null);
    setEditInput('');
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#F0EDE6' }}>
      <header style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        background: community.bg, borderBottom: '1px solid rgba(0,0,0,0.06)',
        padding: '0 16px', height: 56, display: 'flex', alignItems: 'center', gap: 12,
      }}>
        <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, display: 'flex', color: '#1C1C1E' }}>
          <ArrowLeft size={20} strokeWidth={2} />
        </button>
        <LogoLink />
        <span style={{ fontSize: 15, fontWeight: 600, color: '#6C6C70', flex: 1, marginLeft: 6 }}>{community.label}</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: community.accent, fontWeight: 600 }}>
          <Users size={14} strokeWidth={2} /> {postCount}개
        </span>
      </header>

      <main style={{ flex: 1, overflowY: 'auto', paddingTop: 68, paddingBottom: 140 }}>
        <div style={{ margin: '8px 16px 0', background: community.bg, borderRadius: 16, padding: '14px 18px' }}>
          <p style={{ fontSize: 13, color: community.accent, fontWeight: 600, lineHeight: 1.5 }}>{community.preview}</p>
        </div>

        <div style={{ marginTop: 8 }}>
          {posts.length === 0
            ? <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 160 }}>
                <p style={{ fontSize: 13, color: '#AEAEB2' }}>첫 글을 남겨보세요!</p>
              </div>
            : posts.map(post => (
              <div key={post.id} style={{ background: '#fff', padding: '14px 16px', borderBottom: '1px solid #F2EEE8' }}>
                {/* 글 헤더 */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: community.bg, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ fontSize: 10, fontWeight: 700, color: community.accent }}>{post.author[0].toUpperCase()}</span>
                  </div>
                  <div style={{ flex: 1 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#1C1C1E' }}>{post.author}</span>
                    <span style={{ fontSize: 11, color: '#AEAEB2', marginLeft: 6 }}>{timeAgo(post.created_at)}</span>
                  </div>
                  {/* 내 글에만 점 3개 */}
                  {post.author === nickname && (
                    <button
                      onClick={() => setMenuPostId(post.id)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px 2px', color: '#AEAEB2', display: 'flex', alignItems: 'center' }}
                    >
                      <MoreVertical size={16} strokeWidth={2} />
                    </button>
                  )}
                </div>

                {/* 글 내용 — 편집 중이면 textarea */}
                {editingPostId === post.id ? (
                  <div style={{ marginBottom: 10 }}>
                    <textarea
                      value={editInput}
                      onChange={e => setEditInput(e.target.value)}
                      autoFocus
                      rows={3}
                      style={{
                        width: '100%', border: '1.5px solid #D1CEC9', borderRadius: 10,
                        padding: '10px 12px', fontSize: 14, color: '#1C1C1E',
                        background: '#F7F5F1', outline: 'none', resize: 'none',
                        lineHeight: 1.55, boxSizing: 'border-box',
                      }}
                    />
                    <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                      <button
                        onClick={() => { setEditingPostId(null); setEditInput(''); }}
                        style={{ flex: 1, padding: '8px', borderRadius: 10, border: '1px solid #D1CEC9', background: '#fff', fontSize: 13, color: '#6C6C70', cursor: 'pointer', fontWeight: 600 }}
                      >
                        취소
                      </button>
                      <button
                        onClick={() => handleEditSave(post.id)}
                        style={{ flex: 1, padding: '8px', borderRadius: 10, border: 'none', background: community.accent, fontSize: 13, color: '#fff', cursor: 'pointer', fontWeight: 600 }}
                      >
                        저장
                      </button>
                    </div>
                  </div>
                ) : (
                  <p style={{ fontSize: 14, color: '#1C1C1E', lineHeight: 1.55, marginBottom: 10 }}>{post.content}</p>
                )}

                {/* 좋아요 */}
                <button
                  onClick={() => handleLikePost(post)}
                  style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: likedIds.has(post.id) ? 'default' : 'pointer', color: likedIds.has(post.id) ? '#FF3B30' : '#AEAEB2', fontSize: 12 }}
                >
                  <Heart size={13} strokeWidth={1.8} fill={likedIds.has(post.id) ? '#FF3B30' : 'none'} />
                  {post.likes}
                </button>
              </div>
            ))
          }
        </div>
        <div ref={bottomRef} />
      </main>

      {/* 글 작성 인풋 */}
      <div style={{ position: 'fixed', bottom: 80, left: 0, right: 0, background: '#fff', borderTop: '1px solid #F0EDE6', padding: '10px 16px 12px', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ flex: 1, background: '#F0EDE6', borderRadius: 20, display: 'flex', alignItems: 'center', padding: '8px 14px' }}>
          {nickname
            ? <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSubmit()}
                placeholder={`${community.label} 커뮤니티에 글 남기기...`}
                style={{ flex: 1, border: 'none', background: 'transparent', fontSize: 14, color: '#1C1C1E', outline: 'none' }}
              />
            : <span style={{ fontSize: 13, color: '#AEAEB2' }}>닉네임 설정 후 글을 쓸 수 있어요</span>
          }
        </div>
        {nickname && (
          <button
            onClick={handleSubmit}
            disabled={!input.trim() || submitting}
            style={{ width: 38, height: 38, borderRadius: '50%', border: 'none', background: input.trim() ? community.accent : '#D1CEC9', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: input.trim() ? 'pointer' : 'default', flexShrink: 0, transition: 'background 0.15s' }}
          >
            <Send size={16} strokeWidth={2} color="#fff" />
          </button>
        )}
      </div>

      {/* 수정/삭제 액션 시트 */}
      {menuPostId && (
        <>
          <div
            onClick={() => setMenuPostId(null)}
            style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(0,0,0,0.3)' }}
          />
          <div style={{
            position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 201,
            background: '#fff', borderRadius: '20px 20px 0 0',
            padding: '8px 0 40px',
            boxShadow: '0 -4px 24px rgba(0,0,0,0.12)',
          }}>
            <div style={{ width: 36, height: 4, borderRadius: 2, background: '#D1CEC9', margin: '8px auto 16px' }} />
            <button
              onClick={() => { const p = posts.find(x => x.id === menuPostId); if (p) startEdit(p); }}
              style={{
                width: '100%', padding: '16px 24px', border: 'none', background: 'none',
                display: 'flex', alignItems: 'center', gap: 14,
                fontSize: 15, color: '#1C1C1E', cursor: 'pointer', fontWeight: 500,
              }}
            >
              <Pencil size={18} strokeWidth={1.8} color="#3D6B4F" />
              수정
            </button>
            <div style={{ height: 1, background: '#F2EEE8', margin: '0 24px' }} />
            <button
              onClick={() => handleDelete(menuPostId)}
              style={{
                width: '100%', padding: '16px 24px', border: 'none', background: 'none',
                display: 'flex', alignItems: 'center', gap: 14,
                fontSize: 15, color: '#FF3B30', cursor: 'pointer', fontWeight: 500,
              }}
            >
              <Trash2 size={18} strokeWidth={1.8} color="#FF3B30" />
              삭제
            </button>
            <div style={{ height: 8, background: '#F7F5F1' }} />
            <button
              onClick={() => setMenuPostId(null)}
              style={{
                width: '100%', padding: '16px 24px', border: 'none', background: 'none',
                fontSize: 15, color: '#8E8E93', cursor: 'pointer', fontWeight: 600,
              }}
            >
              취소
            </button>
          </div>
        </>
      )}

      <Toolbar />
    </div>
  );
}

function CommunityInner() {
  const searchParams = useSearchParams();
  const [active, setActive] = useState<string | null>(null);
  const [postCounts, setPostCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    const c = searchParams.get('c');
    if (c && COMMUNITIES.find(x => x.id === c)) setActive(c);
  }, [searchParams]);

  useEffect(() => {
    supabase.from('posts').select('community_id').then(({ data }) => {
      if (!data) return;
      const counts: Record<string, number> = {};
      data.forEach((r: { community_id: string }) => { counts[r.community_id] = (counts[r.community_id] ?? 0) + 1; });
      setPostCounts(counts);
    });
  }, []);

  if (active) return <CommunityDetail communityId={active} onBack={() => setActive(null)} />;

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: '#F0EDE6' }}>
      <header style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        background: 'rgba(240,237,230,0.92)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(0,0,0,0.06)', display: 'flex', alignItems: 'center', padding: '0 20px', height: 56,
      }}>
        <LogoLink />
      </header>

      <main style={{ flex: 1, overflowY: 'auto', paddingTop: 68, paddingBottom: 80 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, padding: '16px 16px 0' }}>
          {COMMUNITIES.map(c => (
            <button key={c.id} onClick={() => setActive(c.id)}
              style={{ background: '#fff', border: 'none', borderRadius: 18, overflow: 'hidden', cursor: 'pointer', boxShadow: '0 1px 6px rgba(0,0,0,0.06)', textAlign: 'left' }}
            >
              <div style={{ width: '100%', aspectRatio: '1 / 1', background: c.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <img src={`/icons/${c.id}.png`} alt={c.label} style={{ width: '48%', height: '48%', objectFit: 'contain' }}
                  onError={e => { (e.currentTarget as HTMLImageElement).style.opacity = '0'; }} />
              </div>
              <div style={{ padding: '10px 12px 12px' }}>
                <p style={{ fontSize: 13, fontWeight: 700, color: '#1C1C1E', marginBottom: 2 }}>{c.label}</p>
                <p style={{ fontSize: 11, color: '#8E8E93' }}>게시글 {postCounts[c.id] ?? 0}개</p>
              </div>
            </button>
          ))}
        </div>
      </main>
      <Toolbar />
    </div>
  );
}

export default function CommunityPage() {
  return <Suspense><CommunityInner /></Suspense>;
}
