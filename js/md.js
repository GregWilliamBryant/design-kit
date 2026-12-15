/**
 * Tiny safe Markdown renderer for the Bible: headings, paragraphs, tables, nested lists,
 * ``` and ~~~~ fences, blockquotes, bold, inline code and links. All source text is escaped.
 * Only `trusted` input gets a live Preview of ```html fences.
 */
import { esc } from './ui.js';

const FENCE = /^\s*(`{3,}|~{3,})\s*([\w-]*)/;
const HEADING = /^(#{1,6})\s+(.*)$/;
const ITEM = /^(\s*)([-*+]|\d{1,3}\.)\s+(.*)$/;
const DIVIDER = /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/;

export const slugify = s => s.toLowerCase().replace(/[`*]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section';
export const plain = s => s.replace(/\*\*|`/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

/** True if `line` closes a fence opened with `mark`. */
export const closesFence = (line, mark) => { const t = line.trim(); return t.length >= mark.length && t === mark[0].repeat(t.length); };
export const openFence = line => line.match(FENCE);

const safeHref = u => /^(https?:\/\/|#|mailto:)/i.test(u) || /^[\w./-]+$/.test(u);

/** Inline Markdown to HTML. opts.code(text) may return custom HTML for a code span. */
export function inline(text, opts = {}) {
  const codes = [];
  let s = String(text).replace(/\u0000/g, '').replace(/(`+)([\s\S]*?[^`])\1(?!`)/g, (_, __, c) => {
    codes.push(opts.code?.(c) ?? `<code class="tk-code-inline">${esc(c)}</code>`);
    return `\u0000${codes.length - 1}\u0000`;
  });
  s = esc(s)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, label, url) => safeHref(url) ? `<a class="tk-link" href="${url}"${/^http/i.test(url) ? ' rel="noreferrer noopener" target="_blank"' : ''}>${label}</a>` : m)
    .replace(/\*\*([^*]+(?:\*[^*]+)*)\*\*/g, '<strong>$1</strong>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => codes[i]);
}

/** A code block with Copy, and Code / Preview Tabs for trusted html. */
export function codeBlock(code, lang, opts = {}) {
  const preview = opts.trusted && lang === 'html';
  const pre = `<pre class="tk-code-block ref-pre"${preview ? ' data-pane="code" hidden' : ''} tabindex="0"><code>${esc(code)}</code></pre>`;
  const head = preview
    ? `<div class="tk-tabs ref-tabs" role="tablist"><button type="button" class="tk-tab is-active" role="tab" aria-selected="true" data-tab="preview">Preview</button><button type="button" class="tk-tab" role="tab" aria-selected="false" data-tab="code">Code</button></div>`
    : `<span class="ref-lang">${esc(lang || 'text')}</span>`;
  return `<div class="ref-code"><div class="ref-code__head">${head}<button type="button" class="tk-button tk-button--ghost tk-button--sm" data-copy-code>Copy</button></div>${pre}${preview ? `<div class="ref-preview" data-pane="preview">${code}</div>` : ''}</div>`;
}

const cells = line => {
  const out = []; let cur = '', tick = false;
  const s = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '\\' && s[i + 1] === '|') { cur += '|'; i++; continue; }
    if (c === '`') tick = !tick;
    if (c === '|' && !tick) { out.push(cur.trim()); cur = ''; } else cur += c;
  }
  out.push(cur.trim());
  return out;
};

function list(items, opts) {
  let html = '';
  const stack = []; // {indent, tag}
  for (const it of items) {
    const tag = /\d/.test(it.mark) ? 'ol' : 'ul';
    while (stack.length && it.indent < stack.at(-1).indent) html += `</li></${stack.pop().tag}>`;
    const top = stack.at(-1);
    if (top && it.indent === top.indent && top.tag === tag) html += '</li>';
    else {
      if (top && it.indent === top.indent) html += `</li></${stack.pop().tag}>`;
      stack.push({ indent: it.indent, tag });
      const start = tag === 'ol' && parseInt(it.mark, 10) !== 1 ? ` start="${parseInt(it.mark, 10)}"` : '';
      html += `<${tag}${start}>`;
    }
    const box = it.text.match(/^\[([ xX])\]\s+(.*)$/);
    html += box
      ? `<li class="ref-check"><span class="ref-check__box" role="img" aria-label="${box[1] === ' ' ? 'Not checked' : 'Checked'}">${box[1] === ' ' ? '' : '✓'}</span>${inline(box[2], opts)}`
      : `<li>${inline(it.text, opts)}`;
  }
  while (stack.length) html += `</li></${stack.pop().tag}>`;
  return html;
}

/**
 * Markdown to HTML.
 * opts: trusted, heading(level, text) -> {id, extra}, code(span) -> html|undefined, cell(text) -> html|undefined
 */
export function render(source, opts = {}) {
  const lines = Array.isArray(source) ? source : source.split('\n');
  const out = [];
  const blockStart = (l, next) => FENCE.test(l) || HEADING.test(l) || ITEM.test(l) || /^\s*>/.test(l) || /^-{3,}\s*$/.test(l) || (l.trim().startsWith('|') && DIVIDER.test(next || ''));
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    let m;
    if (!line.trim()) { i++; continue; }
    if ((m = line.match(FENCE))) {
      const body = [];
      for (i++; i < lines.length && !closesFence(lines[i], m[1]); i++) body.push(lines[i]);
      i++;
      out.push(codeBlock(body.join('\n'), m[2], opts));
    } else if ((m = line.match(HEADING))) {
      const level = m[1].length, h = opts.heading?.(level, m[2]) || {};
      const tag = 'h' + Math.min(level, 6);
      out.push(`<div class="ref-heading"><${tag}${h.id ? ` id="${esc(h.id)}"` : ''}>${inline(m[2], opts)}</${tag}>${h.extra || ''}</div>`);
      i++;
    } else if (/^-{3,}\s*$/.test(line)) {
      out.push('<hr>'); i++;
    } else if (line.trim().startsWith('|') && DIVIDER.test(lines[i + 1] || '')) {
      const head = cells(line), rows = [];
      for (i += 2; i < lines.length && lines[i].trim().startsWith('|'); i++) rows.push(cells(lines[i]));
      const td = c => opts.cell?.(c) ?? inline(c, opts);
      out.push(`<div class="ref-tablewrap" tabindex="0"><table><thead><tr>${head.map(c => `<th scope="col">${inline(c, opts)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${head.map((_, n) => `<td>${td(r[n] || '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
    } else if (/^\s*>/.test(line)) {
      const body = [];
      for (; i < lines.length && /^\s*>/.test(lines[i]); i++) body.push(lines[i].replace(/^\s*>\s?/, ''));
      out.push(`<blockquote>${render(body, opts)}</blockquote>`);
    } else if (ITEM.test(line)) {
      const items = [];
      while (i < lines.length) {
        const it = lines[i].match(ITEM);
        if (it) items.push({ indent: it[1].length, mark: it[2], text: it[3] });
        else if (!lines[i].trim() && ITEM.test(lines[i + 1] || '')) { /* loose list */ }
        else if (/^\s{2,}\S/.test(lines[i]) && !FENCE.test(lines[i])) items.at(-1).text += ' ' + lines[i].trim();
        else break;
        i++;
      }
      out.push(list(items, opts));
    } else {
      const para = [line];
      for (i++; i < lines.length && lines[i].trim() && !blockStart(lines[i], lines[i + 1]); i++) para.push(lines[i]);
      out.push(`<p>${inline(para.join(' '), opts)}</p>`);
    }
  }
  return out.join('\n');
}
