// Preferences store — density / pinned orders
//   pub/sub แบบเดียวกับ toast.js, persist ใน localStorage
//   logging: console ทุกการเปลี่ยน (Habit 5)
import { useEffect, useState } from 'react';

const KEY = 'sunrise.prefs';

export type Density = 'compact' | 'comfortable';

export interface Prefs {
  density: Density;
  pins: string[];
  salesGoal: number;
}

const errMsg = (e: unknown): string => (e instanceof Error ? e.message : String(e));

function load(): Prefs {
  try {
    const raw = localStorage.getItem(KEY);
    const p = raw ? JSON.parse(raw) : {};
    return {
      density: p.density === 'compact' ? 'compact' : 'comfortable',
      pins: Array.isArray(p.pins) ? p.pins : [],
      // เป้ายอดขายต่อเดือน — ไม่มี backend field เก็บใน localStorage
      salesGoal: Number(p.salesGoal) > 0 ? Number(p.salesGoal) : 0
    };
  } catch (e) {
    console.log(`[${new Date().toISOString()}] [WARN] [prefs/load] ${errMsg(e)}`);
    return { density: 'comfortable', pins: [], salesGoal: 0 };
  }
}

let state: Prefs = load();
const listeners = new Set<(p: Prefs) => void>();

function emit(): void {
  listeners.forEach((fn) => fn(state));
}
function persist(): void {
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch (e) { console.log(`[${new Date().toISOString()}] [ERROR] [prefs/persist] ${errMsg(e)}`); }
}
function set(patch: Partial<Prefs>): void {
  state = { ...state, ...patch };
  console.log(`[${new Date().toISOString()}] [INFO] [prefs/set] ${JSON.stringify(patch)}`);
  persist();
  emit();
}

export const prefs = {
  get: (): Prefs => state,
  setDensity: (d: string) => set({ density: d === 'compact' ? 'compact' : 'comfortable' }),
  toggleDensity: () => set({ density: state.density === 'compact' ? 'comfortable' : 'compact' }),
  // pin/unpin order
  togglePin: (orderId: string): boolean => {
    const has = state.pins.includes(orderId);
    const pins = has ? state.pins.filter((x) => x !== orderId) : [orderId, ...state.pins];
    set({ pins });
    return !has;
  },
  isPinned: (orderId: string): boolean => state.pins.includes(orderId),
  setSalesGoal: (n: number | string) => set({ salesGoal: Math.max(0, Number(n) || 0) })
};

// React hook — re-render เมื่อ prefs เปลี่ยน
export function usePrefs(): Prefs {
  const [s, setS] = useState<Prefs>(state);
  useEffect(() => {
    const fn = (next: Prefs) => setS(next);
    listeners.add(fn);
    return () => { listeners.delete(fn); };
  }, []);
  return s;
}

// เรียงออเดอร์: ปักหมุดขึ้นบนสุด (คงลำดับเดิมที่เหลือ)
export function sortPinned<T extends { orderId: string }>(orders: T[]): T[] {
  const pins = state.pins;
  if (!pins.length) return orders;
  return [...orders].sort((a, b) => {
    const pa = pins.includes(a.orderId) ? 0 : 1;
    const pb = pins.includes(b.orderId) ? 0 : 1;
    return pa - pb;
  });
}
