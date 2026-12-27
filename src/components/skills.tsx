import Link from 'next/link';
import type { Wire } from '@/lib/content/schema';
import { getExperience, getProjects, getSkills } from '@/lib/content/load';

const motifs: Record<Wire, React.ReactNode> = {
  agents: (
    <>
      <path className="faint" d="M60 45L22 20M60 45L98 20M60 45L22 70M60 45L98 70" />
      <circle className="solid" cx="60" cy="45" r="13" />
      {[[22, 20], [98, 20], [22, 70], [98, 70]].map(([x, y]) => <circle key={`${x}${y}`} className="line" cx={x} cy={y} r="9" />)}
    </>
  ),
  systems: (
    <>
      <rect className="line" x="22" y="10" width="76" height="20" rx="5" />
      <rect className="solid slide" x="22" y="35" width="64" height="20" rx="5" />
      <rect className="line" x="22" y="60" width="76" height="20" rx="5" />
    </>
  ),
  learning: <g className="bars">{[24, 40, 34, 58, 70].map((h, i) => <rect key={h} className={i > 2 ? 'solid' : 'line'} x={16 + i * 19} y={80 - h} width="12" height={h} rx="4" />)}</g>,
  quantum: (
    <>
      <circle className="line" cx="60" cy="45" r="36" />
      <ellipse className="faint" cx="60" cy="45" rx="36" ry="11" />
      <g className="sway"><path className="line" d="M60 45L82 21" /><circle className="solid" cx="82" cy="21" r="7" /></g>
    </>
  ),
};

/** Skills on four wires. Choosing a job or project lights the ones used there, with radio buttons and CSS alone. */
export function Skills() {
  const groups = getSkills();
  const all = groups.flatMap((g) => g.items);
  const sources = [
    ...getExperience().map((e) => ({ id: e.slug, name: e.circuit?.label ?? e.company, href: `/resume#${e.slug}`, uses: e.skills })),
    ...getProjects().map((p) => ({ id: p.slug, name: p.title, href: `/projects/${p.slug}`, uses: p.stack })),
  ].map((s) => ({ ...s, lit: all.filter((i) => [i.name, ...i.also].some((n) => s.uses.includes(n))).map((i) => i.name) }))
    .filter((s) => s.lit.length).slice(0, 14);

  return (
    <fieldset className="skills">
      <legend className="mb-3 text-muted">Pick a job or project to light up what I used there.</legend>
      <div className="flex flex-wrap gap-2">
        <label className="pick"><input type="radio" name="used" className="sr-only" defaultChecked />Everything</label>
        {sources.map((s, i) => (
          <label key={s.id} className="pick"><input type="radio" name="used" className={`sr-only s${i}`} aria-describedby={`used-${s.id}`} />{s.name}</label>
        ))}
      </div>
      <div className="used">
        <p className="used-all text-muted">{all.length} skills, matched against {sources.length} jobs and projects.</p>
        {sources.map((s, i) => (
          <p key={s.id} id={`used-${s.id}`} className={`t${i}`}>
            <strong>{s.lit.length} {s.lit.length === 1 ? 'skill' : 'skills'}:</strong> {s.lit.join(', ')}. <Link href={s.href} className="font-semibold text-accent">See {s.name}</Link>
          </p>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {groups.map((g) => (
          <div key={g.title} className={`skill-card hue-${g.wire}`} data-reveal>
            <div className="flex items-start justify-between gap-4">
              <h3 className="subheading">{g.title}</h3>
              <svg className="motif art" viewBox="0 0 120 90" aria-hidden="true">{motifs[g.wire]}</svg>
            </div>
            <ul className="mt-4 flex flex-wrap gap-2">
              {g.items.map((item) => (
                <li key={item.name} className={`skill ${sources.map((s, i) => (s.lit.includes(item.name) ? `u${i}` : '')).filter(Boolean).join(' ')}`}>{item.name}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </fieldset>
  );
}
