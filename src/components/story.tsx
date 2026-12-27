import Link from 'next/link';
import { getCircuit } from '@/lib/circuit';
import { getStory } from '@/lib/content/load';
import { SmartLink } from './smart-link';

type Circuit = ReturnType<typeof getCircuit>;

/** The circuit as it stood at this chapter: earlier gates in outline, this chapter's gates filled. */
function Progress({ circuit, current }: { circuit: Circuit; current: string[] }) {
  const width = 240 / (circuit.columns - 1);
  const last = Math.max(1, ...circuit.gates.filter((g) => current.includes(g.id)).map((g) => g.column + g.span - 1));
  return (
    <svg viewBox="0 0 240 104" className="progress" aria-hidden="true">
      {[13, 39, 65, 91].map((y) => <path key={y} d={`M0 ${y}H240`} />)}
      {circuit.gates.filter((g) => g.column + g.span - 1 <= last).map((g) => (
        <rect key={g.id} className={`${g.kind} ${current.includes(g.id) ? 'now' : ''}`} rx="4"
          x={(g.column - 2) * width + 3} y={(g.row - 1) * 26 + 4} width={g.span * width - 6} height={g.rows * 26 - 8} />
      ))}
    </svg>
  );
}

export function Story() {
  const { heading, chapters, ending } = getStory();
  const circuit = getCircuit();
  return (
    <section id="story" className="story" aria-labelledby="story-heading">
      <div className="wrap section">
        <h2 id="story-heading" className="heading">{heading}</h2>
        <ol>
          {chapters.map((c) => (
            <li key={c.id} id={c.id} className="chapter">
              <div className="chapter-side">
                <p className="chapter-when">{c.when}</p>
                <Progress circuit={circuit} current={c.gates} />
              </div>
              <div className="chapter-text" data-reveal>
                <h3 className="chapter-title">{c.title}</h3>
                {c.text.map((t) => <p key={t}>{t}</p>)}
                {c.quote && <figure><blockquote>“{c.quote}”</blockquote><figcaption>{c.quoteFrom}</figcaption></figure>}
                {c.links.map((l) => (
                  <p key={l.href} className="font-semibold text-accent">
                    {l.href.startsWith('/') ? <Link href={l.href}>{l.label}</Link> : <SmartLink href={l.href}>{l.label}</SmartLink>}
                  </p>
                ))}
              </div>
            </li>
          ))}
          <li className="chapter">
            <div className="chapter-side"><p className="chapter-when">Next</p></div>
            <div className="chapter-text">
              <h3 className="chapter-title">{ending.title}</h3>
              <p>{ending.text}</p>
              <p><Link className="btn btn-accent" href="/contact">Get in touch</Link></p>
            </div>
          </li>
        </ol>
      </div>
    </section>
  );
}
