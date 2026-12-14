# Bal - raw Turkish honey

A portfolio concept for a headless Shopify store: a scroll story with a flying bee, a honey dipper you can stir and lift, a scroll-scrubbed video, a "tasting tray" set builder and a honeycomb footer.

Built with Next.js (App Router), TypeScript and the Shopify Storefront API. Products, prices and checkout come from a Shopify development store; if the store is not configured, the site falls back to local sample data so it always renders.

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in your own store values
npm run dev
```

## Environment variables

| Name | What it is |
| --- | --- |
| `SHOPIFY_STORE_DOMAIN` | `your-store.myshopify.com` |
| `SHOPIFY_STOREFRONT_PUBLIC_TOKEN` | Storefront API public token (Headless channel) |
| `SHOPIFY_STOREFRONT_PRIVATE_TOKEN` | Storefront API private token, server only |
| `SHOPIFY_API_VERSION` | Optional, defaults to `2025-10` |

Tokens are read only on the server (`src/lib/shopify.ts`). Never commit real values.

## How checkout works

The tray builder sends the chosen product handles to a server action (`src/app/actions.ts`), which creates a Shopify cart and redirects to Shopify's hosted checkout. The store is a development store, so only test payments are possible.

Product handles expected in Shopify: `orange-blossom-honey`, `thyme-honey`, `wildflower-honey`, `anzer-honey`, `pine-honey`, `chestnut-honey`. The product's Vendor field is shown as its region.

Concept and code by Yuliia Khalakhan.
