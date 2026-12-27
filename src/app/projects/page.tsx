import { PageHeader } from '@/components/page-header';
import { MotionToggle } from '@/components/motion';
import { ProjectList } from '@/components/projects';
import { getProjects } from '@/lib/content/load';
import { pageMetadata } from '@/lib/site';

const lead = 'Systems, machine learning and robotics work, each with the problem, the approach and what came out of it.';
export const metadata = pageMetadata('Projects', lead, '/projects');

export default function Projects() {
  return (
    <>
      <PageHeader title="Projects" lead={lead}><MotionToggle /></PageHeader>
      <section className="wrap pb-[var(--section)]" aria-label="All projects"><h2 className="sr-only">All projects</h2><ProjectList projects={getProjects()} /></section>
    </>
  );
}
