import Link from 'next/link';
import { getCircuit } from '@/lib/circuit';
import { wires } from '@/lib/content/schema';
import { MotionToggle } from './motion';

const title = (s: string) => s[0]!.toUpperCase() + s.slice(1);

/** Roles and degrees as gates. Radio buttons and CSS do the work, so it runs without JavaScript. */
export function Circuit() {
  const { gates, columns, selected } = getCircuit();
  return (
    <section className="wrap pb-[var(--section)]" aria-labelledby="path">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-6">
        <h2 id="path" className="subheading">My path, drawn as a circuit</h2>
        <div className="flex flex-wrap items-center gap-x-5 text-sm">
          <span className="key">Work</span><span className="key key-study">University</span>
          <MotionToggle />
        </div>
      </div>
      <fieldset className="circuit">
        <legend className="sr-only">Choose a stage to read about it</legend>
        <div className={`circ n${columns}`}>
          {wires.map((name, i) => (
            <div key={name} className={`wire r${i + 1}`}>
              <span className="track" aria-hidden="true"><i /></span>
              <b>{title(name)}</b>
            </div>
          ))}
          {gates.map((g, i) => (
            <label key={g.id} className={`gate ${g.kind} c${g.column} cs${g.span} r${g.row} rs${g.rows}`}>
              <input type="radio" name="stage" className={`sr-only g${i}`} defaultChecked={i === selected} aria-describedby={`stage-${g.id}`} />
              {g.label}<small>{g.years}</small>
            </label>
          ))}
          <Link href="/contact" className={`gate gate-next c${columns}`}>
            <svg viewBox="0 0 80 56" width="60" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3"><path d="M8 46a32 32 0 0 1 64 0M40 46L62 12" /></svg>
            <span>What’s next?<br /><small>Get in touch</small></span>
          </Link>
        </div>
        <div className="readouts">
          {gates.map((g, i) => (
            <div key={g.id} className={`p${i}`} id={`stage-${g.id}`}>
              <h3 className="subheading">{g.heading}</h3>
              <p className="text-muted">{g.summary} {g.chapter
                ? <a href={`#${g.chapter.id}`} className="font-semibold text-accent">Read the chapter: {g.chapter.title}</a>
                : <Link href={`/resume#${g.id}`} className="font-semibold text-accent">Read more<span className="sr-only"> about {g.label}</span></Link>}</p>
            </div>
          ))}
        </div>
      </fieldset>
    </section>
  );
}
