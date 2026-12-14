import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: 'https://bal-honey-two.vercel.app/', changeFrequency: 'monthly', priority: 1 }];
}
