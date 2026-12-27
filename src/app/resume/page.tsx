import type { ReactNode } from 'react';
import { PageHeader } from '@/components/page-header';
import { getAwards, getEducation, getExperience, getSkills, site } from '@/lib/content/load';
import { formatAwardDate, formatPeriod } from '@/lib/format';
import { assetPath, pageMetadata } from '@/lib/site';

export const metadata = pageMetadata('Résumé', `Roles, education and background of ${site.name}, ${site.role.toLowerCase()}.`, '/resume');

function Stage({ id, period, place, title, where, summary, children }: {
  id: string; period: string; place?: string | undefined; title: string; where: string; summary: string; children: ReactNode;
}) {
  return (
    <article id={id} className="split rule py-8 print:py-2" data-reveal>
      <div>
        <p className="font-semibold">{period}</p>
        {place && <p className="text-base text-muted">{place}</p>}
      </div>
      <div>
        <h3 className="subheading">{title}</h3>
        <p className="mt-1 font-semibold">{where}</p>
        <p className="mt-3 text-muted">{summary}</p>
        {children}
      </div>
    </article>
  );
}

const Chips = ({ items, label }: { items: string[]; label: string }) => (
  <ul className="mt-5 flex flex-wrap gap-2 print:mt-2 print:gap-1" aria-label={label}>{items.map((i) => <li key={i} className="chip">{i}</li>)}</ul>
);

export default function Resume() {
  return (
    <>
      <div className="print-only wrap">
        <p className="title">{site.name}</p>
        <p>{site.role}</p>
        <p>{site.email} | {site.links.linkedin} | {site.links.github}</p>
      </div>
      <div className="no-print">
        <PageHeader title="Résumé" lead="The short version, in dates and facts. The longer version is the story on the home page.">
          <a className="btn btn-accent" href={assetPath(site.resume)} download>Download résumé (PDF)</a>
        </PageHeader>
      </div>
      <section className="wrap pb-[var(--section)] print:pb-1" aria-labelledby="experience">
        <h2 id="experience" className="heading mb-8 print:my-2">Experience</h2>
        {getExperience().map((e) => (
          <Stage key={e.slug} id={e.slug} period={formatPeriod(e)} place={e.place} title={e.title} where={e.note ? `${e.company} (${e.note})` : e.company} summary={e.summary}>
            <ul className="mt-4 list-[square] space-y-2 pl-5 marker:text-accent print:mt-1 print:space-y-0.5">{e.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
            <Chips items={e.skills} label="Skills used" />
          </Stage>
        ))}
      </section>
      <section className="wrap pb-[var(--section)] print:pb-1" aria-labelledby="education">
        <h2 id="education" className="heading mb-8 print:my-2">Education</h2>
        {getEducation().map((e) => (
          <Stage key={e.slug} id={`${e.slug}-degree`} period={formatPeriod(e)} place={e.place} title={e.degree} where={e.institution} summary={e.summary}>
            {e.gpa && <p className="mt-2">GPA {e.gpa}</p>}
            <Chips items={e.coursework} label="Coursework" />
          </Stage>
        ))}
      </section>
      <section className="print-only wrap">
        <h2 className="heading my-2">Skills</h2>
        {getSkills().map((s) => <p key={s.title}><strong>{s.title}:</strong> {s.items.map((i) => i.name).join(', ')}</p>)}
        <h2 className="heading mt-3 mb-2">Awards</h2>
        {getAwards().filter((a) => a.kind === 'award').map((a) => <p key={a.slug}>{a.title}, {a.issuer}{a.date && `, ${formatAwardDate(a.date)}`}</p>)}
      </section>
    </>
  );
}
