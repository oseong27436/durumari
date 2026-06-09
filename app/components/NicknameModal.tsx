'use client';
import { useState } from 'react';

interface Props {
  onSave: (nickname: string) => Promise<boolean>;
}

export default function NicknameModal({ onSave }: Props) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit() {
    const trimmed = value.trim();
    if (trimmed.length < 2) { setError('2자 이상 입력해주세요'); return; }
    if (trimmed.length > 12) { setError('12자 이하로 입력해주세요'); return; }

    setSaving(true);
    const ok = await onSave(trimmed);
    if (!ok) {
      setError('이미 사용 중인 닉네임이에요');
      setSaving(false);
    }
  }

  return (
    <>
      <div style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.5)',
        zIndex: 500,
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
      }} />

      <div style={{
        position: 'fixed', bottom: 0, left: 0, right: 0,
        background: '#F7F5F1',
        borderRadius: '24px 24px 0 0',
        zIndex: 501,
        padding: '28px 24px 48px',
        boxShadow: '0 -8px 40px rgba(0,0,0,0.16)',
      }}>
        <div style={{ width: 36, height: 4, borderRadius: 2, background: '#D1CEC9', margin: '0 auto 24px' }} />

        <h2 style={{ fontSize: 22, fontWeight: 800, color: '#1C1C1E', marginBottom: 6, letterSpacing: -0.5 }}>
          반가워요 👋
        </h2>
        <p style={{ fontSize: 14, color: '#8E8E93', marginBottom: 28, lineHeight: 1.5 }}>
          닉네임을 설정하면 내 방을 공유할 수 있어요
        </p>

        <input
          value={value}
          onChange={e => { setValue(e.target.value); setError(''); }}
          onKeyDown={e => e.key === 'Enter' && handleSubmit()}
          placeholder="닉네임 입력 (2~12자)"
          maxLength={12}
          autoFocus
          style={{
            width: '100%',
            padding: '14px 16px',
            borderRadius: 14,
            border: error ? '1.5px solid #FF3B30' : '1.5px solid #E0DDD8',
            background: '#fff',
            fontSize: 16,
            color: '#1C1C1E',
            outline: 'none',
            boxSizing: 'border-box',
            marginBottom: error ? 8 : 20,
          }}
        />

        {error && (
          <p style={{ fontSize: 12, color: '#FF3B30', marginBottom: 16 }}>{error}</p>
        )}

        <button
          onClick={handleSubmit}
          disabled={saving || !value.trim()}
          style={{
            width: '100%',
            padding: '16px',
            borderRadius: 16,
            border: 'none',
            background: saving || !value.trim() ? '#C8C8C8' : '#1C1C1E',
            color: '#fff',
            fontSize: 16,
            fontWeight: 700,
            cursor: saving || !value.trim() ? 'default' : 'pointer',
            letterSpacing: -0.3,
          }}
        >
          {saving ? '저장 중...' : '시작하기'}
        </button>
      </div>
    </>
  );
}
