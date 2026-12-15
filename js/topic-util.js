/** Small helpers shared by the topic page modules. */
import { esc } from './ui.js';

/** Escaped text with `backticks` shown as inline code. */
export const fmt = s => esc(s).replace(/`([^`]+)`/g, '<code class="tk-code-inline">$1</code>');
export const appTheme = () => document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
export const themeWord = t => t === 'light' ? 'Day' : 'Night';
/** Calls fn whenever the app theme changes. Returns a disposer. */
export function onThemeChange(fn) {
  const mo = new MutationObserver(fn);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => mo.disconnect();
}
/** Segmented toggle: options [[value, label]]. */
export const seg = (name, label, options, value) =>
  `<div class="tp-seg" role="group" aria-label="${esc(label)}" data-seg="${esc(name)}">${options.map(([v, l]) => `<button type="button" data-v="${esc(v)}" aria-pressed="${v === value}">${esc(l)}</button>`).join('')}</div>`;
export function pressSeg(group, value) {
  group.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === value));
}
