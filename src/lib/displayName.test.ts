import { describe, expect, it } from 'vitest';
import { looksLikeDate, orderDisplayName } from './displayName';

describe('looksLikeDate', () => {
  it.each(['15/07/2569', '15-07-2569', '15 กรกฎาคม 2569'])('treats %s as a date', (s) => {
    expect(looksLikeDate(s)).toBe(true);
  });

  it('does not treat a real name as a date', () => {
    expect(looksLikeDate('คุณสมชาย')).toBe(false);
  });
});

describe('orderDisplayName', () => {
  it('returns a dash when there is no order', () => {
    expect(orderDisplayName(null)).toBe('-');
    expect(orderDisplayName(undefined)).toBe('-');
  });

  it('returns the customer name when it is usable', () => {
    expect(orderDisplayName({ customerName: 'คุณสมชาย', orderId: 'A1' })).toBe('คุณสมชาย');
  });

  it('strips a meaningless channel prefix in front of the name', () => {
    expect(orderDisplayName({ customerName: 'FB: Napat', orderId: 'A1' })).toBe('Napat');
  });

  it('falls back to the channel handle when the name is a date', () => {
    const order = { customerName: '15 กรกฎาคม 2569', location: 'Line: PalmJi', orderId: 'A1' };
    expect(orderDisplayName(order)).toBe('Line:PalmJi');
  });

  it('falls back to the order id when no handle exists', () => {
    expect(orderDisplayName({ customerName: '', orderId: 'A7' })).toBe('A7');
  });
});
