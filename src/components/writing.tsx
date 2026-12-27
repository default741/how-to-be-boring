import Link from 'next/link';
import type { Article, Post } from '@/lib/content/load';
import { readingTime } from '@/lib/content/load';
import { Art } from './art';
import { formatDay } from '@/lib/format';
import { SmartLink } from './smart-link';

export function WritingList({ posts, articles }: { posts: Post[]; articles: Article[] }) {
  return (
    <ul className="border-b border-line">
      {posts.map((p) => (
        <li key={p.slug}>
          <Link href={`/blog/${p.slug}`} className="row-link has-art">
            <div className="pic"><Art visual={p.tags.includes('quantum') ? 'quantum' : 'auto'} slug={p.slug} /></div>
            <h3 className="subheading">{p.title}</h3>
            <p className="mt-2 text-muted">{p.description}</p>
            <p className="mt-2 text-base font-semibold"><time dateTime={p.date}>{formatDay(p.date)}</time>, {readingTime(p.body)} min read</p>
          </Link>
        </li>
      ))}
      {articles.map((a) => (
        <li key={a.slug}>
          <SmartLink href={a.url} className="row-link has-art">
            <div className="pic"><Art visual={a.tags.includes('quantum') ? 'quantum' : 'auto'} slug={a.slug} /></div>
            <h3 className="subheading">{a.title}</h3>
            <p className="mt-2 text-base font-semibold">On {a.publisher}{a.date && <>, <time dateTime={a.date}>{formatDay(a.date)}</time></>}</p>
          </SmartLink>
        </li>
      ))}
    </ul>
  );
}

export function TagList({ tags, label }: { tags: string[]; label: string }) {
  return (
    <ul className="flex flex-wrap gap-3" aria-label={label}>
      {tags.map((t) => <li key={t}><Link className="chip" href={`/blog/tags/${t}`}>{t}</Link></li>)}
    </ul>
  );
}
