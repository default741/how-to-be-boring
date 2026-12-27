import Link from 'next/link';
import { PageHeader } from '@/components/page-header';
import { WritingList } from '@/components/writing';
import { getArticles, getPosts, getTags } from '@/lib/content/load';
import { pageMetadata } from '@/lib/site';

type Props = { params: Promise<{ tag: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => getTags().map(({ tag }) => ({ tag }));

export async function generateMetadata({ params }: Props) {
  const { tag } = await params;
  return pageMetadata(`Writing about ${tag}`, `Posts and articles about ${tag}.`, `/blog/tags/${tag}`);
}

export default async function Tag({ params }: Props) {
  const { tag } = await params;
  const has = (e: { tags: string[] }) => e.tags.includes(tag);
  return (
    <>
      <PageHeader title={`Writing about ${tag}`}><Link className="btn" href="/blog">All writing</Link></PageHeader>
      <section className="wrap pb-[var(--section)]" aria-label="Posts"><h2 className="sr-only">Posts</h2><WritingList posts={getPosts().filter(has)} articles={getArticles().filter(has)} /></section>
    </>
  );
}
