'use server';

import { createCheckout, getHoneys } from '@/lib/shopify';

export type CheckoutResult = { ok: true; url: string } | { ok: false; message: string };

/** Turns the selected tray into a Shopify cart and returns the hosted checkout URL. */
export async function checkoutTray(handles: string[]): Promise<CheckoutResult> {
  if (!Array.isArray(handles) || handles.length === 0 || handles.length > 6) {
    return { ok: false, message: 'Pick between one and six honeys.' };
  }
  const { honeys, live } = await getHoneys();
  if (!live) return { ok: false, message: 'The demo store is not connected yet, so checkout is turned off.' };

  const counts = new Map<string, number>();
  for (const h of handles) {
    const honey = honeys.find((x) => x.handle === h);
    if (!honey?.variantId) return { ok: false, message: `${honey?.name ?? h} is not available in the store yet.` };
    counts.set(honey.variantId, (counts.get(honey.variantId) ?? 0) + 1);
  }
  try {
    const url = await createCheckout([...counts].map(([merchandiseId, quantity]) => ({ merchandiseId, quantity })));
    return { ok: true, url };
  } catch (err) {
    console.error('[checkout]', err);
    return { ok: false, message: 'Checkout is not available right now. Try again in a minute.' };
  }
}
