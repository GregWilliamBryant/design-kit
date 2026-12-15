/**
 * Live colour token editor (spec 5.14). Edits are kept in localStorage, applied through one
 * <style> element so every themed region follows, and exported as tokens.json and tokens.css.
 */
import { esc, h, copy, toast } from './ui.js';
import { loadJSON, loadText, pref } from './store.js';

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
const THEMES = [['dark', 'Night'], ['light', 'Day']];
const SURFACES = ['surface-base', 'surface-chrome', 'surface-sunken', 'surface-raised'];
const long = hex => hex.length === 4 ? '#' + [...hex.slice(1)].map(c => c + c).join('') : hex.toLowerCase();

const readEdits = () => { const e = pref.get('tokenEdits', {}); return { dark: { ...e.dark }, light: { ...e.light } }; };
const count = e => Object.keys(e.dark).length + Object.keys(e.light).length;

export function applyEdits(edits = readEdits()) {
  let style = document.getElementById('tk-token-edits');
  if (!count(edits)) return style?.remove();
  if (!style) { style = h('<style id="tk-token-edits"></style>'); document.head.append(style); }
  const block = (sel, o) => `${sel}{${Object.entries(o).filter(([n, v]) => /^[a-z-]+$/.test(n) && HEX.test(v)).map(([n, v]) => `--${n}:${v}`).join(';')}}`;
  style.textContent = block(':root:not([data-theme="light"]),[data-theme="dark"]', edits.dark) + block('[data-theme="light"]', edits.light);
}
applyEdits(); // Saved edits apply as soon as the Handbook loads.

function luminance(hex) {
  const n = parseInt(long(hex).slice(1), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
  return .2126 * r + .7152 * g + .0722 * b;
}
export function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + .05) / (y + .05);
}

/** The pairs each token must pass: [minimum ratio, other tokens]. Null when exempt or decorative. */
function pairs(name) {
  if (['text-primary', 'text-secondary', 'text-muted'].includes(name)) return [4.5, SURFACES];
  if (name === 'accent-text') return [4.5, SURFACES];
  const fg = name.match(/^(success|attention|danger|done)-fg$/);
  if (fg) return [4.5, [...SURFACES, `${fg[1]}-subtle`]];
  if (['border-strong', 'accent-strong', 'focus-ring'].includes(name)) return [3, SURFACES];
  if (name.startsWith('surface-') || (name.endsWith('-subtle') && !name.startsWith('border') && name !== 'neutral-subtle')) return [4.5, ['text-primary']];
  if (name === 'neutral-subtle') return [4.5, ['text-secondary']];
  if (name === 'on-accent') return [4.5, ['accent', 'accent-hover']];
  if (name === 'on-danger') return [4.5, ['danger']];
  if (name.startsWith('signature-')) return [3, ['surface-chrome']];
  return null;
}

function download(filename, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = h(`<a download="${esc(filename)}"></a>`);
  a.href = url; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function tokenEditor(el) {
  const data = await loadJSON('data/tokens.json');
  const tokens = data.color.tokens;
  const original = Object.fromEntries(tokens.map(t => [t.name, t.value]));
  let edits = readEdits();

  const value = (name, theme) => {
    let v = edits[theme][name] ?? original[name]?.[theme];
    const ref = /^\{(.+)\}$/.exec(v || '');
    return ref ? value(ref[1], theme) : v;
  };
  const isRef = name => /^\{.+\}$/.test(original[name].dark);

  const cell = (t, theme, word) => {
    const name = t.name, v = value(name, theme);
    const field = isRef(name)
      ? `<span class="tp-tok__ref">Follows ${esc(original[name][theme].slice(1, -1))}</span>`
      : `<input type="color" class="tp-tok__pick" data-name="${esc(name)}" data-theme-id="${theme}" value="${esc(long(v))}" aria-label="${esc(name)} ${word} colour picker">
         <input type="text" class="tk-input tp-tok__hex" data-name="${esc(name)}" data-theme-id="${theme}" value="${esc(v)}" spellcheck="false" maxlength="7" aria-label="${esc(name)} ${word} hex value">`;
    return `<div class="tp-tok__theme"><span class="tp-tok__word">${word}</span><span class="tp-tok__swatch" data-theme="${theme}" style="background:var(--${esc(name)})"></span>${field}<span class="tp-tok__ratio" data-ratio="${esc(name)}|${theme}"></span></div>`;
  };

  el.innerHTML = `
    <div class="tk-banner tk-banner--attention" data-banner role="status" hidden><b>You have unexported changes.</b><span>They stay in this browser until you export them.</span></div>
    <div class="tp-bar">
      <span class="tp-layer" data-summary aria-live="polite"></span><span class="tp-grow"></span>
      <button type="button" class="tk-button tk-button--secondary" data-act="json">Export tokens.json</button>
      <button type="button" class="tk-button tk-button--secondary" data-act="css">Export tokens.css</button>
      <button type="button" class="tk-button tk-button--ghost" data-act="reset">Reset tokens</button>
    </div>
    <div class="tp-toks">${tokens.map(t => `<div class="tp-tok">
      <div class="tp-tok__name"><code>${esc(t.name)}</code><span>${esc(t.usage)}</span></div>
      ${THEMES.map(([id, word]) => cell(t, id, word)).join('')}</div>`).join('')}</div>`;

  function refresh(sync) {
    let failing = 0;
    el.querySelectorAll('[data-ratio]').forEach(out => {
      const [name, theme] = out.dataset.ratio.split('|');
      const rule = pairs(name);
      if (!rule) { out.innerHTML = '<span class="tp-tok__ref">No contrast rule</span>'; return; }
      const [min, others] = rule;
      const all = others.filter(o => original[o]).map(o => ({ o, r: contrast(value(name, theme), value(o, theme)) }));
      const worst = all.reduce((a, b) => b.r < a.r ? b : a);
      const ok = worst.r >= min;
      if (!ok) failing++;
      out.innerHTML = `<span class="tk-status tk-status--${ok ? 'success' : 'danger'}">${ok ? 'Passing' : 'Failing'}</span><span class="tp-tok__num">${worst.r.toFixed(1)}:1 on ${esc(worst.o)}</span>`;
      out.title = `Needs ${min}:1. ${all.map(a => `${a.o} ${a.r.toFixed(2)}`).join(', ')}`;
    });
    if (sync) el.querySelectorAll('input[data-name]').forEach(i => {
      const v = value(i.dataset.name, i.dataset.themeId);
      i.value = i.type === 'color' ? long(v) : v;
      i.removeAttribute('aria-invalid');
    });
    const n = count(edits);
    el.querySelector('[data-summary]').textContent = `${n} edited · ${failing} failing`;
    el.querySelector('[data-banner]').hidden = !n || JSON.stringify(edits) === pref.get('tokensExported', '');
  }

  function set(name, theme, raw) {
    const v = raw.toLowerCase();
    if (long(v) === long(original[name][theme])) delete edits[theme][name]; else edits[theme][name] = v;
    pref.set('tokenEdits', edits); applyEdits(edits); refresh(false);
  }

  el.addEventListener('input', e => {
    const i = e.target.closest('input[data-name]'); if (!i) return;
    let v = i.value.trim();
    if (v && v[0] !== '#') v = '#' + v;
    // Typing: wait for six digits, so a half-typed value is not applied as a short one.
    const ok = HEX.test(v) && (i.type === 'color' || v.length === 7);
    i.toggleAttribute('aria-invalid', !ok);
    if (!ok) return;
    set(i.dataset.name, i.dataset.themeId, v);
    el.querySelectorAll(`input[data-name="${i.dataset.name}"][data-theme-id="${i.dataset.themeId}"]`).forEach(o => { if (o !== i) { o.value = o.type === 'color' ? long(v) : v; o.removeAttribute('aria-invalid'); } });
  });
  el.addEventListener('change', e => {
    const i = e.target.closest('input.tp-tok__hex'); if (!i) return;
    let v = i.value.trim();
    if (v && v[0] !== '#') v = '#' + v;
    if (HEX.test(v)) set(i.dataset.name, i.dataset.themeId, long(v));
    refresh(true);
  });

  el.addEventListener('click', async e => {
    const act = e.target.closest('[data-act]')?.dataset.act; if (!act) return;
    if (act === 'reset') {
      edits = { dark: {}, light: {} };
      pref.set('tokenEdits', edits); applyEdits(edits); refresh(true);
      return toast('Tokens reset', 'Every colour is back to the published value.');
    }
    if (act === 'json') {
      const out = structuredClone(data);
      for (const t of out.color.tokens) for (const [id] of THEMES) if (edits[id][t.name]) t.value[id] = edits[id][t.name];
      download('tokens.json', JSON.stringify(out, null, 2) + '\n', 'application/json');
    } else {
      let css = await loadText('assets/css/tokens.css');
      for (const [id, head] of [['dark', /:root,\s*\[data-theme="dark"\]\s*\{[^}]*\}/], ['light', /^\[data-theme="light"\]\s*\{[^}]*\}/m]]) {
        css = css.replace(head, block => Object.entries(edits[id]).reduce((b, [n, v]) => b.replace(new RegExp(`(--${n}:\\s*)[^;]+;`), `$1${v};`), block));
      }
      download('tokens.css', css, 'text/css');
    }
    pref.set('tokensExported', JSON.stringify(edits)); refresh(false);
  });
  refresh(false);
}

/** A text-only "Propose a change" Panel: a prefilled Markdown note to paste into a prompt. */
export function proposePanel(el, subject) {
  const note = () => {
    const e = readEdits();
    const lines = THEMES.flatMap(([id, word]) => Object.entries(e[id]).map(([n, v]) => `- ${n} (${word}): ${v}`));
    return `Propose a change to Toolkit Night (${subject}).\n\nWhat should change:\n\n\nWhy:\n\n${lines.length ? `\nLocal colour edits:\n${lines.join('\n')}\n` : ''}`;
  };
  el.innerHTML = `<h2 class="hb-h2">Propose a change</h2><div class="tk-panel tp-propose">
    <label class="tk-field"><span>Note for Claude</span><textarea class="tk-input" rows="8">${esc(note())}</textarea></label>
    <div><button type="button" class="tk-button tk-button--secondary">Copy note</button></div></div>`;
  const area = el.querySelector('textarea');
  let typed = false;
  area.addEventListener('input', () => { typed = true; });
  area.addEventListener('focus', () => { if (!typed) area.value = note(); });
  el.querySelector('button').addEventListener('click', () => copy(typed ? area.value : note(), 'Note copied'));
}
