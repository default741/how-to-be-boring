import type { Metadata } from 'next';
import { site } from '@/lib/content/load';

/** Add the base path to a file in public/. next/link adds it to page links by itself. */
export const assetPath = (file: string) => site.basePath + encodeURI(file);
export const absoluteUrl = (page = '/') => site.siteUrl + site.basePath + (page === '/' ? '/' : page);

export function pageMetadata(title: string | null, description: string, page: string): Metadata {
  const full = title ? `${title} | ${site.name}` : `${site.name} | ${site.role}`;
  const image = { url: absoluteUrl('/social.png'), width: 1200, height: 630, alt: `${site.name}, ${site.role}` };
  return {
    title: full,
    description,
    alternates: { canonical: absoluteUrl(page), types: { 'application/rss+xml': absoluteUrl('/blog/rss.xml') } },
    openGraph: { type: 'website', siteName: site.name, title: full, description, url: absoluteUrl(page), images: [image] },
    twitter: { card: 'summary_large_image', title: full, description, images: [image] },
  };
}
