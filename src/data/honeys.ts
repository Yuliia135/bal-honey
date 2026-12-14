export type Honey = {
  handle: string;
  name: string;
  origin: string;
  /** local jar image used for the animated jars */
  image: string;
  price: number;
  currency: string;
  /** Shopify variant id; null when the store is not connected */
  variantId: string | null;
};

/** Fallback catalogue, used when the Shopify store is not configured or unreachable. */
export const LOCAL_HONEYS: Honey[] = [
  { handle: 'orange-blossom-honey', name: 'Orange blossom', origin: 'Antalya', image: '/img/jar-orange.png', price: 9, currency: 'EUR', variantId: null },
  { handle: 'thyme-honey', name: 'Thyme', origin: 'Aegean hills', image: '/img/jar-thyme.png', price: 11, currency: 'EUR', variantId: null },
  { handle: 'wildflower-honey', name: 'Wildflower', origin: 'Anatolia', image: '/img/jar-wildflower.png', price: 8, currency: 'EUR', variantId: null },
  { handle: 'anzer-honey', name: 'Anzer', origin: 'Rize highlands', image: '/img/jar-anzer.png', price: 38, currency: 'EUR', variantId: null },
  { handle: 'pine-honey', name: 'Pine', origin: 'Muğla', image: '/img/jar-pine.png', price: 14, currency: 'EUR', variantId: null },
  { handle: 'chestnut-honey', name: 'Chestnut', origin: 'Black Sea', image: '/img/jar-chestnut.png', price: 15, currency: 'EUR', variantId: null },
];
