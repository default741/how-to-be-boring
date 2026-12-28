# How to be boring

The portfolio and blog of Abde Manaaf Ghadiali, at <https://default741.github.io/how-to-be-boring/>.
It is a static Next.js site on GitHub Pages: no server, no database, no trackers.

## Run it

You need Node 22.18 or later.

```bash
npm ci
npm run dev        # http://localhost:3000/how-to-be-boring, drafts included
```

To see exactly what visitors get:

```bash
npm run build      # checks content, builds, adds the security policy, checks the result
npm run preview    # http://localhost:4173/how-to-be-boring/
```

## Change the content

Everything you read on the site comes from `content/`. You add an entry by adding a file, never by editing a component. A missing field, a bad date or a broken link stops the build and names the file.

| To add | Create | Copy from |
| :-- | :-- | :-- |
| A job | `content/experience/<name>.yaml` | `zyncora.yaml` |
| A degree | `content/education/<name>.yaml` | `gwu.yaml` |
| A project | `content/projects/<address>.mdx` | `monday-kernel.mdx` |
| An award or certificate | `content/awards/<name>.yaml` | `atlas-award.yaml`, `pytorch.yaml` |
| A blog post | `content/posts/<address>.mdx` | `formatting-guide.mdx` |
| An article on another site | `content/articles/<name>.yaml` | `quantum.yaml` |

The chapters on the home page are in `content/story.yaml`. Each one lists the circuit gates it covers. Name, links, email and headline are in `content/site.yaml`. Skills, hobbies and forwarding addresses have a file each.

- **File names** use lower case words joined by hyphens. For projects and posts, the name is the address.
- **Your current job** starts in `content/experience/current-role.yaml`. Fill it in and set `draft: false`. Leave out `end` for a job you still hold.
- **The circuit** on the home page is drawn from the `circuit` part of jobs and degrees: which wires a gate sits on, how wide it is, and whether it shares a column with the one before (`parallel`).
- **Project links** are optional: `repo` for the code, `paper` for a whitepaper and `demo` for a live demo.
- **Project art** is chosen with `visual`. Leave it out and the site draws a small circuit from the project's address.
- **Images** go in `public/images`. Shrink them first, to about 1,200 pixels wide.
- **Images in a post** use `<Figure>`, with the size of the picture. `spotify-streams-course.mdx` has an example.
- **`todo`** can be added to any file. `npm run check:content` lists these notes, and they are never shown on the site.

### Publish a post

1. Copy `content/posts/formatting-guide.mdx` and rename it. It shows every formatting feature.
2. Edit the title, description, date and tags. Write below the second `---`.
3. Read it with `npm run dev`.
4. Remove `draft: true` and commit.

Tag pages, reading time, the RSS feed and the sitemap update themselves. MDX files can run code while the site is built, so only publish files you trust.

### Update the résumé

The PDF is printed from the site, so the two always agree.

```bash
npx playwright install chromium   # once
npm run build && npm run resume
```

Read `public/AbdeManaaf_Resume.pdf` before you commit it.

## Change the design

Colours, type sizes and spacing are tokens at the top of `src/app/globals.css`, with the light and dark value side by side. Do not use inline styles: the security policy blocks them, and the build fails if it finds one.

## Test it

```bash
npm run typecheck && npm run lint
npx playwright install             # once
npm run build && npm test          # Chromium, Firefox and WebKit
npm run lighthouse                 # writes reports/lighthouse.md
```

`npm run build:drafts` builds with drafts, so the tests can cover the formatting guide, which stays a draft. (On Windows, use Git Bash for this one.) If you edit `src/lib/mdx/rehype-code.mjs`, delete `.next` before building.

## Deploy

Merging to `master` runs every check and then deploys. Nothing deploys if a check fails. In the repository settings, **Pages > Source** must be **GitHub Actions**. To undo a release, revert its commit on `master`.

See [SECURITY.md](SECURITY.md) for how the site is protected and what to turn on in your GitHub account. `docs/` holds private source material and is ignored by Git. Keep it that way.
