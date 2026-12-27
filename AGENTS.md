# AGENTS.md

A static Next.js portfolio for GitHub Pages. Read `README.md` for content and commands, and `SECURITY.md` for the security model.

- `docs/` is private. Never read it into the site, commit it or publish it.
- Use only facts the owner has given. Put an open question in a file's `todo` list, never in visible text.
- Content lives in `content/`, its rules in `src/lib/content/schema.ts`. Add data there, not in components.
- The CSP blocks inline styles and event handlers. Use a class. `next/image` is avoided because it writes an inline style.
- Use `next/link` or `SmartLink` for pages, and `assetPath()` for files in `public/`. The site lives under `/how-to-be-boring`.
- `src/lib` and `scripts` also run directly in Node, so their relative imports keep the `.ts` ending.
- Animate `transform` and `opacity` only. Content must be readable without JavaScript, and looping motion must stop with the "Pause motion" button and with `prefers-reduced-motion`.
- Before handing over: `npm run typecheck && npm run lint && npm run build && npm test`.
- Do not push, merge or deploy without the owner's approval.
