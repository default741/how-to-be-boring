import type { MetadataRoute } from 'next';
import { getPosts, getProjects, getTags } from '@/lib/content/load';
import { absoluteUrl } from '@/lib/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['/', '/resume', '/projects', '/blog', '/awards', '/hobbies', '/contact',
    ...getProjects().map((p) => `/projects/${p.slug}`), ...getTags().map((t) => `/blog/tags/${t.tag}`)];
  return [
    ...pages.map((page) => ({ url: absoluteUrl(page) })),
    ...getPosts().map((p) => ({ url: absoluteUrl(`/blog/${p.slug}`), lastModified: p.updated ?? p.date })),
  ];
}
