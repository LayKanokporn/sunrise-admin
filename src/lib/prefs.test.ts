import { beforeEach, describe, expect, it } from 'vitest';
import { prefs, sortPinned } from './prefs';

beforeEach(() => {
  localStorage.clear();
  prefs.setDensity('comfortable');
  prefs.setSalesGoal(0);
  prefs.get().pins.slice().forEach((id) => prefs.togglePin(id));
});

describe('prefs', () => {
  it('toggles density and persists it', () => {
    prefs.toggleDensity();
    expect(prefs.get().density).toBe('compact');
    expect(JSON.parse(localStorage.getItem('sunrise.prefs') || '{}').density).toBe('compact');
  });

  it('pins and unpins an order, returning the new pinned state', () => {
    expect(prefs.togglePin('A1')).toBe(true);
    expect(prefs.isPinned('A1')).toBe(true);
    expect(prefs.togglePin('A1')).toBe(false);
    expect(prefs.isPinned('A1')).toBe(false);
  });

  it('never stores a negative or non-numeric sales goal', () => {
    prefs.setSalesGoal(-50);
    expect(prefs.get().salesGoal).toBe(0);
    prefs.setSalesGoal('abc');
    expect(prefs.get().salesGoal).toBe(0);
    prefs.setSalesGoal('12000');
    expect(prefs.get().salesGoal).toBe(12000);
  });
});

describe('sortPinned', () => {
  it('moves pinned orders to the top and keeps the rest in order', () => {
    prefs.togglePin('C');
    const sorted = sortPinned([{ orderId: 'A' }, { orderId: 'B' }, { orderId: 'C' }]);
    expect(sorted.map((o) => o.orderId)).toEqual(['C', 'A', 'B']);
  });

  it('returns the input untouched when nothing is pinned', () => {
    const input = [{ orderId: 'A' }, { orderId: 'B' }];
    expect(sortPinned(input)).toBe(input);
  });
});
