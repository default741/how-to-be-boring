import Link from 'next/link';
import type { Project } from '@/lib/content/load';
import { Art } from './art';

const stack = (p: Project) => p.stack.slice(0, 4).join(', ');

export function FeaturedProject({ project: p }: { project: Project }) {
  return (
    <Link href={`/projects/${p.slug}`} className="panel plain" data-reveal>
      <div>
        <h3 className="heading">{p.title}</h3>
        <p className="text-[17px]">{p.summary}<br /><strong>{stack(p)}</strong></p>
      </div>
      <div><Art visual={p.visual} slug={p.slug} /></div>
    </Link>
  );
}

export function ProjectRow({ project: p }: { project: Project }) {
  return (
    <Link href={`/projects/${p.slug}`} className="row" data-reveal>
      <div className="pic"><Art visual={p.visual} slug={p.slug} /></div>
      <h3>{p.title}</h3>
      <p className="text-muted">{p.summary}<br /><span className="font-semibold text-text">{stack(p)}</span></p>
    </Link>
  );
}

export function ProjectList({ projects }: { projects: Project[] }) {
  const featured = projects.find((p) => p.featured);
  return (
    <>
      {featured && <FeaturedProject project={featured} />}
      <div className="mt-7">{projects.filter((p) => p !== featured).map((p) => <ProjectRow key={p.slug} project={p} />)}</div>
    </>
  );
}
