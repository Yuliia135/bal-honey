import 'server-only';
import { cacheLife } from 'next/cache';
import { LOCAL_HONEYS, type Honey } from '@/data/honeys';

const DOMAIN = process.env.SHOPIFY_STORE_DOMAIN;
const PUBLIC_TOKEN = process.env.SHOPIFY_STOREFRONT_PUBLIC_TOKEN;
const PRIVATE_TOKEN = process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;
const API_VERSION = process.env.SHOPIFY_API_VERSION ?? '2025-10';

export const shopifyConfigured = Boolean(DOMAIN);

type GqlResponse<T> = { data?: T; errors?: { message: string }[] };

/** Server-side Storefront API call. Uses the private token when it is set, the public token otherwise, and tokenless access as a last resort. */
export async function storefront<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  if (!DOMAIN) throw new Error('SHOPIFY_STORE_DOMAIN is not set');
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (PRIVATE_TOKEN) headers['Shopify-Storefront-Private-Token'] = PRIVATE_TOKEN;
  else if (PUBLIC_TOKEN) headers['X-Shopify-Storefront-Access-Token'] = PUBLIC_TOKEN;

  const res = await fetch(`https://${DOMAIN}/api/${API_VERSION}/graphql.json`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query, variables }),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Storefront API ${res.status}`);
  const json = (await res.json()) as GqlResponse<T>;
  if (json.errors?.length) throw new Error(json.errors.map((e) => e.message).join('; '));
  return json.data as T;
}

const PRODUCTS_QUERY = /* GraphQL */ `
  query Honeys {
    products(first: 20, sortKey: CREATED_AT) {
      nodes {
        handle
        title
        vendor
        variants(first: 1) { nodes { id price { amount currencyCode } } }
      }
    }
  }
`;

type ProductsData = {
  products: {
    nodes: {
      handle: string;
      title: string;
      vendor: string;
      variants: { nodes: { id: string; price: { amount: string; currencyCode: string } }[] };
    }[];
  };
};

/** Honeys with live prices and variant ids from Shopify, in the light-to-dark order of the design.
 *  Falls back to the local catalogue so the site always renders. */
export async function getHoneys(): Promise<{ honeys: Honey[]; live: boolean }> {
  'use cache';
  cacheLife('minutes');
  if (!shopifyConfigured) return { honeys: LOCAL_HONEYS, live: false };
  try {
    const data = await storefront<ProductsData>(PRODUCTS_QUERY);
    const byHandle = new Map(data.products.nodes.map((p) => [p.handle, p]));
    let matched = 0;
    const honeys = LOCAL_HONEYS.map((local) => {
      const p = byHandle.get(local.handle);
      const v = p?.variants.nodes[0];
      if (!p || !v) return local;
      matched++;
      return {
        ...local,
        origin: p.vendor && p.vendor !== DOMAIN?.split('.')[0] ? p.vendor : local.origin,
        price: Number(v.price.amount),
        currency: v.price.currencyCode,
        variantId: v.id,
      };
    });
    return { honeys, live: matched > 0 };
  } catch (err) {
    console.error('[shopify] falling back to local catalogue:', err);
    return { honeys: LOCAL_HONEYS, live: false };
  }
}

const CART_CREATE = /* GraphQL */ `
  mutation CartCreate($lines: [CartLineInput!]!) {
    cartCreate(input: { lines: $lines }) {
      cart { checkoutUrl }
      userErrors { message }
    }
  }
`;

type CartCreateData = { cartCreate: { cart: { checkoutUrl: string } | null; userErrors: { message: string }[] } };

export async function createCheckout(lines: { merchandiseId: string; quantity: number }[]): Promise<string> {
  const data = await storefront<CartCreateData>(CART_CREATE, { lines });
  const { cart, userErrors } = data.cartCreate;
  if (!cart) throw new Error(userErrors.map((e) => e.message).join('; ') || 'Cart was not created');
  return cart.checkoutUrl;
}
