import Link from 'next/link';
import { Circuit } from '@/components/circuit';
import { ProjectList } from '@/components/projects';
import { Story } from '@/components/story';
import { WritingList } from '@/components/writing';
import { getArticles, getPosts, getProjects, site } from '@/lib/content/load';
import { assetPath, absoluteUrl } from '@/lib/site';

const person = {
  '@context': 'https://schema.org', '@type': 'Person',
  name: site.name, jobTitle: site.role, url: absoluteUrl('/'), sameAs: Object.values(site.links),
};

export default function Home() {
  const posts = getPosts().slice(0, 4);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, '\\u003c') }} />
      <section className="wrap hero">
        <div>
          <h1 className="display">{site.headline}</h1>
          <p className="lead mt-5">{site.intro}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a className="btn btn-accent" href="#story">Read the story</a>
            <Link className="btn" href="/projects">See the projects</Link>
          </div>
        </div>
        <img src={assetPath('/images/portrait.webp')} width="640" height="800" alt={`Portrait of ${site.name}`} />
      </section>
      <Circuit />
      <Story />
      <section className="wrap section" aria-labelledby="projects">
        <h2 id="projects" className="heading mb-7">Things I have built</h2>
        <ProjectList projects={getProjects().slice(0, 4)} />
        <p className="mt-6"><Link className="btn" href="/projects">All projects</Link></p>
      </section>
      <section className="wrap pb-[var(--section)] split" aria-labelledby="writing">
        <h2 id="writing" className="heading">Writing</h2>
        <div data-reveal><WritingList posts={posts} articles={getArticles().slice(0, 4 - posts.length)} /></div>
      </section>
    </>
  );
}
