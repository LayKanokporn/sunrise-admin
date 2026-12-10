import { describe, expect, it } from 'vitest';
import { mock } from './mock';

type Orders = { orders: Array<{ orderId: string; deliveryDateISO: string; grandTotal: number; items: unknown[]; status: string }> };
const all = async () => (await mock.orders({})) as unknown as Orders;

describe('mock api', () => {
  it('generates orders across a 31-day window', async () => {
    const { orders } = await all();
    const days = new Set(orders.map((o) => o.deliveryDateISO));
    expect(days.size).toBe(31);
  });

  it('filters orders by a single date and by a range', async () => {
    const { orders } = await all();
    const day = orders[0].deliveryDateISO;
    const one = (await mock.orders({ date: day })) as unknown as Orders;
    expect(one.orders.every((o) => o.deliveryDateISO === day)).toBe(true);

    const range = (await mock.orders({ from: day, to: day })) as unknown as Orders;
    expect(range.orders.length).toBe(one.orders.length);
  });

  it('addItem and removeItem keep the grand total consistent', async () => {
    const { orders } = await all();
    const o = orders[0];
    const before = o.grandTotal;
    const added = await mock.addItem(o.orderId, { menu: 'ทดสอบ', unit: 'ชิ้น', qty: 2, price: 150 });
    expect(added).toMatchObject({ ok: true, newGrand: before + 150 });

    const removed = await mock.removeItem(o.orderId, 'ทดสอบ');
    expect(removed).toMatchObject({ ok: true, newGrand: before });
  });

  it('search uses the later (substring across name, phone, id, menu) definition', async () => {
    const { orders } = await all();
    const id = orders[3].orderId;
    const res = (await mock.search(id, 5)) as unknown as Orders;
    expect(res.orders.some((o) => o.orderId === id)).toBe(true);
  });

  it('returns not found when updating an unknown order', async () => {
    expect(await mock.update('nope', { note: 'x' })).toMatchObject({ ok: false });
  });
});
