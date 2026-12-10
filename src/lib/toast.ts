// Toast store — module-level pub/sub (ไม่พึ่ง lib)
//   รองรับ: success / error / undo (มีปุ่มเลิกทำ + countdown)
export interface Toast {
  id: number;
  type: 'success' | 'error' | 'info' | 'undo';
  msg: string;
  duration?: number;
  onUndo?: () => void;
}
type NewToast = Omit<Toast, 'id'>;

let toasts: Toast[] = [];
const listeners = new Set<(t: Toast[]) => void>();
let nextId = 1;

function emit(): void {
  listeners.forEach((fn) => fn(toasts));
}

export function subscribeToasts(fn: (t: Toast[]) => void): () => void {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

export function getToasts(): Toast[] {
  return toasts;
}

function add(toast: NewToast): number {
  const id = nextId++;
  const t: Toast = { id, ...toast };
  toasts = [...toasts, t];
  emit();
  if (toast.duration !== 0) {
    setTimeout(() => dismiss(id), toast.duration || 2500);
  }
  return id;
}

export function dismiss(id: number): void {
  toasts = toasts.filter((t) => t.id !== id);
  emit();
}

export const toast = {
  success: (msg: string) => add({ type: 'success', msg, duration: 2200 }),
  error:   (msg: string) => add({ type: 'error',   msg, duration: 3500 }),
  info:    (msg: string) => add({ type: 'info',    msg, duration: 2500 }),
  // undo toast — มีปุ่ม "เลิกทำ" + countdown 5s
  undo: (msg: string, onUndo: () => void) => add({ type: 'undo', msg, onUndo, duration: 5000 })
};
