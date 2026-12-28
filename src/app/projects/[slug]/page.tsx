import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Art } from '@/components/art';
import { SmartLink } from '@/components/smart-link';
import { getProjects } from '@/lib/content/load';
import { pageMetadata } from '@/lib/site';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => getProjects().map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const project = getProjects().find((p) => p.slug === slug);
  return project ? pageMetadata(project.title, project.summary, `/projects/${slug}`) : {};
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const projects = getProjects();
  const index = projects.findIndex((p) => p.slug === slug);
  const project = projects[index];
  if (!project) notFound();
  const next = projects[(index + 1) % projects.length]!;
  const { default: Body } = await import(`@content/projects/${slug}.mdx`);

  return (
    <article>
      <div className="wrap pt-6 pb-[clamp(36px,4vw,60px)]">
        <Link href="/projects" className="inline-flex min-h-11 items-center font-semibold">All projects</Link>
        <div className="panel mt-3">
          <div><h1 className="title">{project.title}</h1><p className="lead mt-2">{project.summary}</p></div>
          <div><Art visual={project.visual} slug={slug} /></div>
        </div>
      </div>
      <div className="wrap split pb-[var(--section)]">
        <aside aria-label="Project details">
          <h2 className="subheading">{project.category}</h2>
          <ul className="mt-5 flex flex-wrap gap-2" aria-label="Tools used">{project.stack.map((s) => <li key={s} className="chip">{s}</li>)}</ul>
          <div className="mt-7 flex flex-wrap gap-3">
            {project.repo && <SmartLink className="btn btn-accent" href={project.repo}>View the code</SmartLink>}
            {project.paper && <SmartLink className="btn" href={project.paper}>Read the whitepaper</SmartLink>}
            {project.demo && <SmartLink className="btn" href={project.demo}>Open the demo</SmartLink>}
          </div>
        </aside>
        <div className="prose"><Body /></div>
      </div>
      {next !== project && (
        <nav className="wrap pb-[var(--section)]" aria-label="More projects">
          <Link href={`/projects/${next.slug}`} className="row-link border-b"><h2 className="heading">Next: {next.title}</h2></Link>
        </nav>
      )}
    </article>
  );
}
