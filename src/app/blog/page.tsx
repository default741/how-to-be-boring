import { PageHeader } from '@/components/page-header';
import { TagList, WritingList } from '@/components/writing';
import { getArticles, getPosts, getTags } from '@/lib/content/load';
import { assetPath, pageMetadata } from '@/lib/site';

const lead = 'Notes on machine learning engineering, quantum computing and production software.';
export const metadata = pageMetadata('Blog', lead, '/blog');

export default function Blog() {
  return (
    <>
      <PageHeader title="Blog" lead={lead}><a className="btn" href={assetPath('/blog/rss.xml')}>RSS feed</a></PageHeader>
      <section className="wrap split pb-[var(--section)]">
        <div><h2 className="subheading mb-5">Topics</h2><TagList label="Topics" tags={getTags().map((t) => t.tag)} /></div>
        <div><h2 className="sr-only">All writing</h2><WritingList posts={getPosts()} articles={getArticles()} /></div>
      </section>
    </>
  );
}
