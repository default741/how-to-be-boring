import { createCssVariablesTheme, createHighlighter } from 'shiki';

/**
 * Highlight code at build time with class names. Shiki normally writes inline styles,
 * which the site's Content Security Policy blocks.
 */
const theme = createCssVariablesTheme({ name: 'site', variablePrefix: '--code-' });
const languages = ['python', 'typescript', 'tsx', 'javascript', 'json', 'yaml', 'bash', 'rust', 'csharp', 'sql', 'html', 'css', 'diff', 'markdown'];
let highlighter;

const text = (node) => (node.type === 'text' ? node.value : (node.children ?? []).map(text).join(''));
const slugify = (value) => value.toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');

export default function rehypeCode() {
  return async (tree, file) => {
    highlighter ??= createHighlighter({ themes: [theme], langs: languages });
    const shiki = await highlighter;
    const used = new Set();

    const visit = (node) => {
      if (/^h[23]$/.test(node.tagName ?? '') && !node.properties.id) {
        let id = slugify(text(node)) || 'section';
        while (used.has(id)) id += '-2';
        used.add(id);
        node.properties.id = id;
      }
      if (node.tagName === 'pre' && node.children[0]?.tagName === 'code') {
        const code = node.children[0];
        const lang = code.properties.className?.[0]?.replace('language-', '') ?? 'text';
        const loaded = shiki.getLoadedLanguages().includes(lang);
        if (!loaded && lang !== 'text') file.message(`Code language "${lang}" is not in rehype-code.mjs, so it is not highlighted`);
        const { tokens } = shiki.codeToTokens(text(code).replace(/\n$/, ''), { lang: loaded ? lang : 'text', theme: 'site' });
        const title = /title="([^"]+)"/.exec(code.data?.meta ?? '')?.[1];
        code.children = tokens.flatMap((line, i) => [
          ...(i ? [{ type: 'text', value: '\n' }] : []),
          ...line.map(({ content, color }) => {
            const name = /--code-token-([\w-]+)/.exec(color ?? '')?.[1];
            const value = { type: 'text', value: content };
            return name ? { type: 'element', tagName: 'span', properties: { className: [`tok-${name}`] }, children: [value] } : value;
          }),
        ]);
        // Long lines scroll sideways, so keyboard users must be able to reach the block.
        Object.assign(node.properties, { tabIndex: 0, role: 'region', ariaLabel: title ? `Code: ${title}` : `Code example, ${lang}` });
        if (title) node.properties.dataTitle = title;
      } else if (node.tagName === 'input') {
        node.properties.ariaLabel = node.properties.checked ? 'Done' : 'Not done';
      } else if (node.tagName === 'th' || node.tagName === 'td') {
        // MDX would turn the align attribute into an inline style.
        if (node.properties.align) node.properties.className = [`align-${node.properties.align}`];
        delete node.properties.align;
      } else if (node.tagName === 'table') {
        const table = { ...node };
        Object.assign(node, { tagName: 'div', properties: { className: ['table-scroll'], tabIndex: 0, role: 'region', ariaLabel: 'Table' }, children: [table] });
        table.children.forEach(visit);
        return;
      }
      node.children?.forEach(visit);
    };
    visit(tree);
  };
}
