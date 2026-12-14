import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://bal-honey-two.vercel.app'),
  title: 'Bal - raw Turkish honey',
  description: 'Six raw honeys from the Turkish hills, light to dark. A headless Shopify concept store by Yuliia Khalakhan.',
  openGraph: {
    title: 'Bal - raw Turkish honey',
    description: 'Six raw honeys from the Turkish hills, light to dark. Build your own tasting tray.',
    images: [{ url: '/img/hero-bg.webp', width: 1672, height: 941, alt: 'Honey dripping from a sunlit honeycomb' }],
    type: 'website',
  },
  alternates: { canonical: '/' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500&family=Bodoni+Moda:ital,opsz,wght@0,6..96,400;1,6..96,400&display=swap"
          rel="stylesheet"
        />
        <link rel="preload" as="image" href="/img/hero-bg.webp" fetchPriority="high" />
        <link rel="preload" as="image" href="/img/bee-body2.webp" />
      </head>
      <body>{children}</body>
    </html>
  );
}
