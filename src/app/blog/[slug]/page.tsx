import Link from 'next/link';
import { notFound } from 'next/navigation';
import { TagList } from '@/components/writing';
import { getPosts, readingTime } from '@/lib/content/load';
import { formatDay } from '@/lib/format';
import { pageMetadata } from '@/lib/site';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;

/**
 * A static export refuses a dynamic route with no pages, which is the case until the first
 * post is published. The build deletes the page made from this placeholder.
 */
const placeholder = 'no-posts-yet';
export function generateStaticParams() {
  const posts = getPosts();
  return posts.length ? posts.map(({ slug }) => ({ slug })) : [{ slug: placeholder }];
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const post = getPosts().find((p) => p.slug === slug);
  return post ? pageMetadata(post.title, post.description, `/blog/${slug}`) : {};
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  if (slug === placeholder) return null;
  const post = getPosts().find((p) => p.slug === slug);
  if (!post) notFound();
  const { default: Body } = await import(`@content/posts/${slug}.mdx`);
  return (
    <article className="wrap pt-6 pb-[var(--section)]">
      <Link href="/blog" className="inline-flex min-h-11 items-center font-semibold">All writing</Link>
      <h1 className="title mt-3">{post.title}</h1>
      <p className="lead mt-7">{post.description}</p>
      <div className="split mt-12">
        <aside aria-label="Post details" className="space-y-5">
          <p><time dateTime={post.date}>{formatDay(post.date)}</time><br /><span className="text-muted">{readingTime(post.body)} min read</span></p>
          {post.updated && <p className="text-base">Updated <time dateTime={post.updated}>{formatDay(post.updated)}</time></p>}
          <TagList label="Tags" tags={post.tags} />
        </aside>
        <div className="prose"><Body /></div>
      </div>
    </article>
  );
}
