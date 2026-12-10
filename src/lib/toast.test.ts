import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { dismiss, getToasts, subscribeToasts, toast } from './toast';

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  getToasts().forEach((t) => dismiss(t.id));
  vi.useRealTimers();
});

describe('toast store', () => {
  it('adds a toast and removes it after its duration', () => {
    toast.success('saved');
    expect(getToasts()).toHaveLength(1);
    expect(getToasts()[0]).toMatchObject({ type: 'success', msg: 'saved' });

    vi.advanceTimersByTime(2200);
    expect(getToasts()).toHaveLength(0);
  });

  it('keeps an undo toast longer than a success toast', () => {
    toast.undo('cancelled', () => {});
    vi.advanceTimersByTime(2200);
    expect(getToasts()).toHaveLength(1);
    vi.advanceTimersByTime(2800);
    expect(getToasts()).toHaveLength(0);
  });

  it('notifies subscribers and stops after unsubscribe', () => {
    const fn = vi.fn();
    const off = subscribeToasts(fn);
    toast.info('hello');
    expect(fn).toHaveBeenCalledTimes(1);

    off();
    toast.info('again');
    expect(fn).toHaveBeenCalledTimes(1);
  });
});
