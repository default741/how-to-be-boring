import fs from 'node:fs';
import path from 'node:path';
import * as schema from '../src/lib/content/schema.ts';
import { getRedirects, getSkills, getHobbies, getStory, readAll, site } from '../src/lib/content/load.ts';
import { getCircuit } from '../src/lib/circuit.ts';

/** Validates every content file, drafts included, and lists the open questions in them. */
const problems: string[] = [];
const groups = {
  experience: readAll('experience', schema.experienceSchema),
  education: readAll('education', schema.educationSchema),
  projects: readAll('projects', schema.projectSchema),
  posts: readAll('posts', schema.postSchema),
  articles: readAll('articles', schema.articleSchema),
  awards: readAll('awards', schema.awardSchema),
};
getSkills();
getHobbies();
getRedirects();

const needFile = (owner: string, file?: string) => {
  if (file && !fs.existsSync(path.join('public', file))) problems.push(`${owner}: public${file} does not exist`);
};
needFile('site.yaml', site.resume);
for (const a of groups.awards) for (const f of [a.image, a.file]) needFile(`awards/${a.slug}`, f);

for (const [name, entries] of Object.entries(groups)) {
  for (const { draft, slug, body, ...entry } of entries) {
    const rest = { ...entry, todo: undefined };
    if (!draft && /\b(TODO|TBC|FIXME)\b/.test(body + JSON.stringify(rest))) problems.push(`${name}/${slug}: published text contains a TODO. Move it to the "todo" list`);
    if (name === 'projects' && !draft && !body.trim()) problems.push(`projects/${slug}: write something below the front matter`);
  }
}
if (groups.projects.filter((p) => p.featured && !p.draft).length > 1) problems.push('projects: only one project can be featured');
const { columns, gates } = getCircuit();
if (columns > 10 || gates.length > 9) problems.push('The circuit holds up to 9 gates. Remove "circuit" from an older entry');

const known = new Set(gates.map((g) => g.id));
for (const c of getStory().chapters) for (const id of c.gates) if (!known.has(id)) problems.push(`story.yaml: chapter "${c.id}" names "${id}", which is not on the circuit`);
if (/\b(TODO|TBC|FIXME)\b/.test(JSON.stringify(getStory()))) problems.push('story.yaml: the text contains a TODO');

const todos = [...site.todo.map((t) => `site: ${t}`),
  ...Object.entries(groups).flatMap(([name, list]) => list.flatMap((e) => e.todo.map((t) => `${name}/${e.slug}: ${t}`)))];
if (todos.length) console.log(`Open questions (never shown on the site):\n${todos.map((t) => `  - ${t}`).join('\n')}`);
if (problems.length) {
  console.error(`\nContent problems:\n${problems.map((p) => `  - ${p}`).join('\n')}`);
  process.exit(1);
}
console.log(`\nContent is valid: ${Object.entries(groups).map(([n, l]) => `${l.length} ${n}`).join(', ')}`);
