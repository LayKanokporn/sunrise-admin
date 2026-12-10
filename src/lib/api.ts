// API client — ห่อ fetch + log + error handling

import { mock } from './mock';

const API_BASE = import.meta.env.VITE_API_URL;
const USE_MOCK = String(import.meta.env.VITE_USE_MOCK||'').toLowerCase() === 'true';

type Level = 'INFO' | 'WARN' | 'ERROR' | 'TRACE';
type Params = Record<string, string | number | boolean | null | undefined>;
// Shape of every Apps Script response; extra fields vary by action.
export interface ApiResponse {
  ok: boolean;
  duplicate?: boolean;
  error?: string;
  [key: string]: unknown;
}

function log(level: Level, fn: string, msg: string, ctx?: unknown): void {
  const ts = new Date().toISOString();
  const line = `[${ts}] [${level}] [api/${fn}] ${msg}` + (ctx ? ' | ' + JSON.stringify(ctx) : '');
  console.log(line);
}

async function call(action: string, params: Params = {}): Promise<ApiResponse> {
  const t0 = performance.now();
  const url = new URL(API_BASE);
  url.searchParams.set('api', action);
  Object.entries(params).forEach(([k,v]) => {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
  });

  log('INFO', action, 'request', { params });
  try {
    const res = await fetch(url.toString(), { method: 'GET' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = (await res.json()) as ApiResponse;
    // duplicate ไม่ใช่ error — ส่งกลับให้ UI ถามยืนยัน
    if (!json.ok && !json.duplicate) throw new Error(json.error || 'API returned ok=false');
    log('TRACE', action, `${Math.round(performance.now()-t0)}ms`);
    return json;
  } catch(e) {
    log('ERROR', action, e instanceof Error ? e.message : String(e), { params });
    throw e;
  }
}

if (USE_MOCK) console.log('[INFO] [api] MOCK MODE — ไม่ต่อ API จริง');

// เก็บ uid ของ admin ปัจจุบัน — write APIs ต้องใช้
let _currentUid = '';
export function setAuthUid(uid?: string | null): void { _currentUid = uid || ''; }

// Parameters are loosely typed for now: the call sites are still .jsx and the
// mock layer is untyped. Tighten per endpoint as pages move to TypeScript.
type Fields = Params;

export const api = USE_MOCK ? mock : {
  verify: (uid: string) => call('verify', { uid }),
  orders: (params?: Params) => call('orders', params),
  production: (from: string, to: string) => call('production', { from, to }),
  stats: (month: string) => call('stats', { month }),
  ping: () => call('ping'),
  // write
  update:     (orderId: string, fields?: Fields) => call('update', { uid:_currentUid, orderId, ...fields }),
  urgent:     (orderId: string, on: boolean)     => call('urgent', { uid:_currentUid, orderId, on: on?1:0 }),
  paid:       (orderId: string, slip?: string)   => call('paid',   { uid:_currentUid, orderId, slip:slip||'', on:1 }),
  unpaid:     (orderId: string)                  => call('paid',   { uid:_currentUid, orderId, on:0 }),
  cancel:     (orderId: string)                  => call('cancel', { uid:_currentUid, orderId }),
  // ประกาศเข้ากลุ่ม LINE — 1 ออเดอร์ / รายการทั้งวัน
  announce:      (orderId: string) => call('announce', { uid:_currentUid, orderId }),
  announceDay:   (date?: string)   => call('announce', { uid:_currentUid, scope:'today', date: date||'' }),
  status:     (orderId: string, value: string) => call('status', { uid:_currentUid, orderId, value }),
  note:       (orderId: string, value: string) => call('note',   { uid:_currentUid, orderId, value }),
  addItem:    (orderId: string, item?: Fields) => call('addItem', { uid:_currentUid, orderId, ...item }),
  removeItem: (orderId: string, menu: string)  => call('removeItem', { uid:_currentUid, orderId, menu }),
  parseSave:  (text: string, force?: boolean)  => call('parseSave', { uid:_currentUid, text, force: force ? 1 : '' }),
  // new endpoints
  search:     (q: string, limit?: number) => call('search', { q, limit }),
  customer:   (name: string)              => call('customer', { name }),
  menus:      ()                          => call('menus'),
  newcount:   (since?: string | number)   => call('newcount', { since }),
  audit:      (limit?: number)            => call('audit', { limit }),
  // timeline การแก้ไขของออเดอร์เดียว
  orderlog:   (orderId: string)           => call('orderlog', { orderId }),
  // gamified team board
  team:          (month?: string)  => call('team', { month }),
  teamHeartbeat: (name?: string)   => call('teamheartbeat', { uid:_currentUid, name: name||'' }),
  teamProfile:   (fields?: Fields) => call('teamprofile',  { uid:_currentUid, ...fields })
};
