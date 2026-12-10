import { describe, expect, it, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';

vi.mock('./api', () => ({
  api: { status: vi.fn(), urgent: vi.fn(), paid: vi.fn(), cancel: vi.fn() },
}));

import { api } from './api';
import { getToasts, dismiss } from './toast';
import { useOrderActions } from './useOrderActions';

const mocked = api as unknown as Record<string, ReturnType<typeof vi.fn>>;

function setup() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  qc.setQueryData(['orders'], {
    orders: [
      { orderId: 'A1', customerName: 'Napat', status: 'preparing', isUrgent: false },
      { orderId: 'A2', customerName: 'Mali', status: 'preparing' },
    ],
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={qc}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => useOrderActions(), { wrapper });
  const read = (id: string) =>
    (qc.getQueryData(['orders']) as { orders: Array<Record<string, unknown>> }).orders.find(
      (o) => o.orderId === id,
    );
  return { result, read };
}

beforeEach(() => {
  getToasts().forEach((t) => dismiss(t.id));
  Object.values(mocked).forEach((fn) => fn.mockReset());
});

describe('useOrderActions', () => {
  it('patches the cached order optimistically and keeps it on success', async () => {
    mocked.status.mockResolvedValue({ ok: true });
    const { result, read } = setup();

    await result.current.setStatus(read('A1') as never, 'completed', 'Delivered');

    expect(mocked.status).toHaveBeenCalledWith('A1', 'completed');
    expect(read('A1')?.status).toBe('completed');
    expect(read('A2')?.status).toBe('preparing');
    expect(getToasts()[0]).toMatchObject({ type: 'undo' });
  });

  it('rolls the cache back and shows an error toast when the API fails', async () => {
    mocked.cancel.mockResolvedValue({ ok: false, error: 'locked' });
    const { result, read } = setup();

    await expect(result.current.cancel(read('A1') as never)).rejects.toThrow('locked');

    expect(read('A1')?.status).toBe('preparing');
    expect(getToasts().some((t) => t.type === 'error')).toBe(true);
  });

  it('marks paid without offering undo', async () => {
    mocked.paid.mockResolvedValue({ ok: true });
    const { result, read } = setup();

    await result.current.markPaid(read('A2') as never);

    expect(read('A2')?.paymentStatus).toBe('Paid');
    expect(getToasts()[0]).toMatchObject({ type: 'success' });
  });
});
