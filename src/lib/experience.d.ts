import type { Honey } from '@/data/honeys';
import type { CheckoutResult } from '@/app/actions';
export function startExperience(honeys: Honey[], onCheckout: (handles: string[]) => Promise<CheckoutResult>): void;
