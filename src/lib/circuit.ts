import { wires } from './content/schema.ts';
import { getEducation, getExperience, getStory } from './content/load.ts';
import { formatYears } from './format.ts';

/** Turn roles and degrees into gates. Column 1 holds the wire labels. */
export function getCircuit() {
  const jobs = getExperience().map((e) => ({ ...e, heading: `${e.title}, ${e.company}` }));
  const degrees = getEducation().map((e) => ({ ...e, heading: `${e.degree}, ${e.institution}` }));
  const entries = [...jobs, ...degrees].filter((e) => e.circuit)
    .sort((a, b) => (a.start ?? a.end ?? '').localeCompare(b.start ?? b.end ?? ''));

  const { chapters } = getStory();
  let next = 2;
  let column = 2;
  const gates = entries.map((e) => {
    const { label, wires: on, span, parallel } = e.circuit!;
    if (!parallel) {
      column = next;
      next += span;
    }
    const id = e.slug + ('degree' in e ? '-degree' : '');
    return {
      id, kind: 'degree' in e ? 'study' as const : e.circuit!.kind,
      chapter: chapters.find((c) => c.gates.includes(id)),
      label, years: formatYears(e), heading: e.heading, summary: e.summary,
      column, span, row: wires.indexOf(on[0]!) + 1, rows: on.length,
    };
  });
  const featured = entries.findIndex((e) => e.circuit!.featured);
  return { gates, columns: next, selected: featured < 0 ? gates.length - 1 : featured };
}
