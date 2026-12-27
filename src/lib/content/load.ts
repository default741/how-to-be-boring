import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import { z } from 'zod';
import * as schema from './schema.ts';

const root = path.join(process.cwd(), 'content');
export const showDrafts = process.env.NODE_ENV === 'development' || process.env.SHOW_DRAFTS === '1';

function check<S extends z.ZodType>(type: S, data: unknown, file: string): z.output<S> {
  const result = type.safeParse(data);
  if (result.success) return result.data;
  throw new Error(`content/${file} is not valid\n${z.prettifyError(result.error)}`);
}

/** Split `---` front matter from the body of an MDX file. */
function splitFrontMatter(source: string, file: string) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(source);
  if (!match) throw new Error(`content/${file} needs front matter between two --- lines`);
  return { data: parse(match[1]!) as unknown, body: match[2]! };
}

function readFile<S extends z.ZodType>(file: string, type: S) {
  return check(type, parse(fs.readFileSync(path.join(root, file), 'utf8')), file);
}

export type Entry<T> = T & { slug: string; body: string };

/** Read every file in a folder, drafts included. */
export function readAll<S extends z.ZodType>(folder: string, type: S): Entry<z.output<S>>[] {
  return fs.readdirSync(path.join(root, folder)).filter((f) => /\.(ya?ml|mdx)$/.test(f)).sort().map((name) => {
    const file = `${folder}/${name}`;
    const slug = name.replace(/\.\w+$/, '');
    if (!schema.slugPattern.test(slug)) throw new Error(`content/${file}: name files in lower case words joined by hyphens`);
    const source = fs.readFileSync(path.join(root, file), 'utf8');
    const { data, body } = name.endsWith('.mdx') ? splitFrontMatter(source, file) : { data: parse(source) as unknown, body: '' };
    return { ...(check(type, data, file) as object), slug, body } as Entry<z.output<S>>;
  });
}

const visible = <T extends { draft: boolean }>(entries: T[]) => entries.filter((e) => showDrafts || !e.draft);

export type Experience = Entry<z.output<typeof schema.experienceSchema>>;
export type Education = Entry<z.output<typeof schema.educationSchema>>;
export type Project = Entry<z.output<typeof schema.projectSchema>>;
export type Post = Entry<z.output<typeof schema.postSchema>>;
export type Article = Entry<z.output<typeof schema.articleSchema>>;
export type Award = Entry<z.output<typeof schema.awardSchema>>;

const byDate = (a: { start?: string | undefined; end?: string | undefined }, b: typeof a) =>
  (b.start ?? b.end ?? '').localeCompare(a.start ?? a.end ?? '');

export const site = readFile('site.yaml', schema.siteSchema);
// The placeholder role would put "TODO" on screen, so it stays hidden even when drafts are shown.
export const getExperience = () => readAll('experience', schema.experienceSchema).filter((e) => !e.draft).sort(byDate);
export const getEducation = () => readAll('education', schema.educationSchema).filter((e) => !e.draft).sort(byDate);
export const getProjects = () => visible(readAll('projects', schema.projectSchema)).sort((a, b) => a.order - b.order);
export const getPosts = () => visible(readAll('posts', schema.postSchema)).sort((a, b) => b.date.localeCompare(a.date));
export const getArticles = () => visible(readAll('articles', schema.articleSchema));
export const getAwards = () =>
  visible(readAll('awards', schema.awardSchema)).sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '') || a.title.localeCompare(b.title));
export const getSkills = () => readFile('skills.yaml', schema.skillsSchema);
export const getHobbies = () => readFile('hobbies.yaml', schema.hobbiesSchema);
export const getStory = () => readFile('story.yaml', schema.storySchema);
export const getRedirects = () => readFile('redirects.yaml', schema.redirectsSchema);

export function getTags() {
  const count = new Map<string, number>();
  for (const { tags } of [...getPosts(), ...getArticles()]) for (const tag of tags) count.set(tag, (count.get(tag) ?? 0) + 1);
  return [...count].map(([tag, total]) => ({ tag, total })).sort((a, b) => a.tag.localeCompare(b.tag));
}

/** Minutes at 220 words a minute, counting code. */
export const readingTime = (body: string) => Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 220));
