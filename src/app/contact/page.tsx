import { PageHeader } from '@/components/page-header';
import { SmartLink } from '@/components/smart-link';
import { site } from '@/lib/content/load';
import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata('Contact', `Email ${site.name} or connect on LinkedIn, GitHub and Medium.`, '/contact');

const links = [
  ['LinkedIn', site.links.linkedin, 'Career conversations and updates'],
  ['GitHub', site.links.github, 'Repositories and experiments'],
  ['Medium', site.links.medium, 'Longer technical writing'],
] as const;

export default function Contact() {
  const [user, domain] = site.email.split('@');
  return (
    <>
      <PageHeader title="Contact" lead={site.contact.intro} />
      <section className="wrap pb-[var(--section)]" aria-labelledby="reach">
        <h2 id="reach" className="sr-only">Ways to reach me</h2>
        <a href={`mailto:${site.email}`} className="plain block rounded-xl bg-warm-tint p-[clamp(20px,2.6vw,36px)]">
          <span className="block font-semibold">Email me</span>
          <span className="wide mt-2 block text-[clamp(14px,2.4vw,26px)] leading-snug font-semibold [overflow-wrap:anywhere] underline decoration-2 underline-offset-8">{user}<wbr />@{domain}</span>
        </a>
        <ul className="mt-10 border-b border-line">
          {links.map(([name, href, note]) => (
            <li key={name}><SmartLink href={href} className="row-link flex flex-wrap items-baseline justify-between gap-x-8"><h3 className="subheading">{name}</h3><span className="text-muted">{note}</span></SmartLink></li>
          ))}
        </ul>
      </section>
      <section className="bg-tint">
        <div className="wrap section split">
          <h2 className="heading">Good reasons to write</h2>
          <ul className="border-b border-line">{site.contact.topics.map((t) => <li key={t} className="rule subheading wide py-4 font-semibold">{t}</li>)}</ul>
        </div>
      </section>
    </>
  );
}
