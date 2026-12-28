import { z } from 'zod';

/** Fields every content file may carry. Neither is ever rendered. */
const base = {
  /** Drafts are left out of production builds. */
  draft: z.boolean().default(false),
  /** Open questions. `npm run check:content` lists them. */
  todo: z.array(z.string()).default([]),
};

const text = z.string().trim().min(1);
const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use YYYY-MM');
const day = z.iso.date('Use YYYY-MM-DD');
const https = z.url({ protocol: /^https$/, error: 'Use a full https:// address' });
const asset = z.string().regex(/^\/[^\\]+$/, 'Start with / and point to a file in public/');
export const slugPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const tag = z.string().regex(slugPattern, 'Use lower case words joined by hyphens');

export const wires = ['agents', 'systems', 'learning', 'quantum'] as const;
export const wire = z.enum(wires);
export type Wire = z.infer<typeof wire>;

const circuit = z.strictObject({
  label: text,
  /** Neighbouring wires the gate sits on, from top to bottom. */
  wires: z.array(wire).min(1).refine(
    (list) => list.every((w, i) => i === 0 || wires.indexOf(w) === wires.indexOf(list[i - 1]!) + 1),
    'List neighbouring wires in order: agents, systems, learning, quantum',
  ),
  /** Width in columns on a wide screen. */
  span: z.number().int().min(1).max(3).default(1),
  /** Share a column with the entry before it. */
  parallel: z.boolean().default(false),
  /** Sets the colour: cool for work, warm for study. Degrees are always study. */
  kind: z.enum(['work', 'study']).default('work'),
  /** Selected when the page opens. */
  featured: z.boolean().default(false),
});

const period = { start: month.optional(), end: month.optional() };
const validPeriod = (v: { start?: string | undefined; end?: string | undefined }) =>
  Boolean(v.start ?? v.end) && (!v.start || !v.end || v.start <= v.end);
const periodError = 'Give a start or an end, with the start first';

export const experienceSchema = z.strictObject({
  ...base, ...period,
  title: text, company: text, note: text.optional(), place: text.optional(),
  summary: text, highlights: z.array(text).min(1), skills: z.array(text).default([]),
  circuit: circuit.optional(),
}).refine(validPeriod, periodError);

export const educationSchema = z.strictObject({
  ...base, ...period,
  degree: text, institution: text, place: text.optional(), summary: text,
  gpa: text.optional(), focus: text.optional(), coursework: z.array(text).default([]),
  circuit: circuit.optional(),
}).refine(validPeriod, periodError);

export const visuals = ['kernel', 'news', 'text', 'audio', 'drone', 'languages', 'quantum', 'auto'] as const;
export type Visual = (typeof visuals)[number];

export const projectSchema = z.strictObject({
  ...base,
  title: text, summary: text.max(160), order: z.number().int(),
  featured: z.boolean().default(false),
  visual: z.enum(visuals).default('auto'),
  category: text, stack: z.array(text).min(1),
  repo: https.optional(), paper: https.optional(), demo: https.optional(),
});

export const postSchema = z.strictObject({
  ...base,
  title: text, description: text.max(200), date: day, updated: day.optional(),
  tags: z.array(tag).min(1),
});

export const articleSchema = z.strictObject({
  ...base, title: text, url: https, publisher: text, date: day.optional(), tags: z.array(tag).min(1),
});

export const awardSchema = z.strictObject({
  ...base,
  kind: z.enum(['award', 'certificate']),
  title: text, issuer: text,
  date: z.string().regex(/^\d{4}(-(0[1-9]|1[0-2])|-Q[1-4])?$/, 'Use YYYY, YYYY-MM or YYYY-Q1').optional(),
  /** Sorts certificates from the same month, lowest first. */
  order: z.number().int().default(0),
  quote: text.optional(), image: asset.optional(), alt: text.optional(), file: asset.optional(),
}).refine((v) => !v.image || v.alt, 'An image needs alt text');

export const skillsSchema = z.array(z.strictObject({ title: text, wire,
  items: z.array(z.union([
    text.transform((name) => ({ name, also: [] as string[] })),
    z.strictObject({ name: text, also: z.array(text).default([]) }),
  ])).min(1),
}));

export const hobbiesSchema = z.strictObject({
  books: z.array(z.strictObject({ title: text, author: text })),
  featuredGame: z.strictObject({ name: text, note: text }),
  games: z.array(z.strictObject({ name: text, genre: text })),
  channels: z.array(z.strictObject({ name: text, note: text })),
});

export const storySchema = z.strictObject({
  heading: text,
  chapters: z.array(z.strictObject({
    id: tag, when: text, title: text, text: z.array(text).min(1),
    /** Circuit entries this chapter covers. */
    gates: z.array(tag).default([]),
    quote: text.optional(), quoteFrom: text.optional(),
    links: z.array(z.strictObject({ label: text, href: z.union([https, asset]) })).default([]),
  })).min(1),
  ending: z.strictObject({ title: text, text }),
});

export const redirectsSchema = z.array(z.strictObject({
  from: z.string().regex(/^\/[a-z0-9/-]+$/),
  to: z.string().regex(/^\/[a-z0-9/-]*(#[a-z0-9-]+)?$/, 'Redirect only to a page on this site'),
}));

export const siteSchema = z.strictObject({
  todo: base.todo,
  name: text, role: text, description: text.max(170), headline: text, intro: text, statement: text,
  siteUrl: https, basePath: z.string().regex(/^\/[a-z0-9-]+$/), email: z.email(),
  links: z.strictObject({ github: https, linkedin: https, medium: https }),
  resume: asset,
  contact: z.strictObject({ intro: text, topics: z.array(text) }),
});
