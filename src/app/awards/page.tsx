import { PageHeader } from '@/components/page-header';
import { Skills } from '@/components/skills';
import { getAwards } from '@/lib/content/load';
import { formatAwardDate } from '@/lib/format';
import { assetPath, pageMetadata } from '@/lib/site';

export const metadata = pageMetadata('Skills and awards', 'The tools used across machine learning, systems and quantum computing, with certificates and recognition from past teams.', '/awards');

export default function Awards() {
  const all = getAwards();
  const awards = all.filter((a) => a.kind === 'award');
  const certificates = all.filter((a) => a.kind === 'certificate')
    .sort((a, b) => (a.date ?? '').localeCompare(b.date ?? '') || a.order - b.order);
  const years = [...new Set(certificates.map((c) => c.date?.slice(0, 4) ?? 'Undated'))];
  return (
    <>
      <PageHeader title="Skills and awards" lead="The tools I use and where I used them, the courses I finished, and kind words from people I worked with." />
      <section id="skills" className="wrap pb-[var(--section)]" aria-labelledby="skills-title">
        <h2 id="skills-title" className="heading mb-3">Skills</h2>
        <Skills />
      </section>
      <section className="bg-tint" aria-labelledby="certificates">
        <div className="wrap section">
          <h2 id="certificates" className="heading">Certificates</h2>
          <p className="mt-2 text-muted">Learning has been a constant. Open one to see the certificate.</p>
          <ol className="timeline">
            {years.map((year) => (
              <li key={year}>
                <h3 className="year">{year}</h3>
                <ul>
                  {certificates.filter((c) => (c.date?.slice(0, 4) ?? 'Undated') === year).map((c) => (
                    <li key={c.slug} className="cert">
                      {c.file ? <a href={assetPath(c.file)}>{c.title}</a> : <strong>{c.title}</strong>}
                      <span>{c.issuer}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="bg-warm-tint" aria-labelledby="awards">
        <div className="wrap section">
          <h2 id="awards" className="heading mb-8">Awards</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {awards.map((a) => (
              <figure key={a.slug} className="award" data-reveal>
                {a.image && <img src={assetPath(a.image)} alt={a.alt} width="800" height="600" loading="lazy" />}
                <figcaption>
                  <h3 className="subheading">{a.title}</h3>
                  <p className="text-sm text-muted">{a.issuer}{a.date && `, ${formatAwardDate(a.date)}`}</p>
                  {a.quote && <blockquote>“{a.quote}”</blockquote>}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
