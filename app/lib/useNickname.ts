'use client';
import { useState, useEffect } from 'react';
import { supabase } from './supabase';

export type UserInfo = { id: string; nickname: string };

export function useNickname() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('durumari_user');
    if (stored) {
      setUser(JSON.parse(stored));
    }
    setLoading(false);
  }, []);

  async function saveNickname(nickname: string): Promise<boolean> {
    const { data, error } = await supabase
      .from('users')
      .insert({ nickname })
      .select('id, nickname')
      .single();

    if (error) return false;

    const info: UserInfo = { id: data.id, nickname: data.nickname };
    localStorage.setItem('durumari_user', JSON.stringify(info));
    setUser(info);
    return true;
  }

  return { user, loading, saveNickname };
}
