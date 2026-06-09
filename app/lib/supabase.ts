import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export type RoomItem = { id: string; col: number; row: number; dir: number };

export type RoomRow = {
  id: string;
  user_id: string;
  nickname: string;
  items: RoomItem[];
  likes: number;
  published_at: string;
};
