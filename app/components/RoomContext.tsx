'use client';
import { createContext, useContext, useState, ReactNode } from 'react';

export interface PlacedItem {
  uid: string;
  itemId: string;
  c: number;
  r: number;
  dir: 0 | 1;
}

export type RoomItemDB = { id: string; col: number; row: number; dir: number };

interface RoomCtx {
  placed: PlacedItem[];
  setPlaced: (fn: (prev: PlacedItem[]) => PlacedItem[]) => void;
  toDBItems: () => RoomItemDB[];
}

const Ctx = createContext<RoomCtx>({ placed: [], setPlaced: () => {}, toDBItems: () => [] });

export function RoomProvider({ children }: { children: ReactNode }) {
  const [placed, setPlaced] = useState<PlacedItem[]>([]);

  function toDBItems(): RoomItemDB[] {
    return placed.map(p => ({ id: p.itemId, col: p.c, row: p.r, dir: p.dir }));
  }

  return <Ctx.Provider value={{ placed, setPlaced, toDBItems }}>{children}</Ctx.Provider>;
}

export function dbItemsToPlaced(items: RoomItemDB[]): PlacedItem[] {
  return items.map((item, i) => ({
    uid: `db_${i}_${item.id}`,
    itemId: item.id,
    c: item.col,
    r: item.row,
    dir: item.dir as 0 | 1,
  }));
}

export const useRoom = () => useContext(Ctx);
