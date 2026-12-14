'use client';

import { useEffect } from 'react';
import type { Honey } from '@/data/honeys';
import { checkoutTray } from '@/app/actions';
import { startExperience } from '@/lib/experience';

/** Starts the scroll story and wires the tasting tray to Shopify checkout. Renders nothing itself. */
export default function Experience({ honeys, live }: { honeys: Honey[]; live: boolean }) {
  useEffect(() => {
    document.documentElement.dataset.store = live ? 'live' : 'demo';
    startExperience(honeys, checkoutTray);
  }, [honeys, live]);
  return null;
}
