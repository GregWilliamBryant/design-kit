/** The right-hand Inspector (a bottom Sheet on phones): a summary of one topic. */
import { esc } from './ui.js';

const list = (title, items) => items?.length ? `<h3 class="ls-sec">${title}</h3><ul>${items.slice(0, 5).map(i => `<li>${esc(i)}</li>`).join('')}</ul>` : '';

/**
 * info: {slug, title, topic?, callout?, rows?:[{label, sub, key}], rowsTitle, board?, canTour}
 * Buttons carry data-act (close, tour) or data-key (a row to fly to).
 */
export function inspectorHTML({ slug, title, topic, callout, rows, rowsTitle, canTour, size }) {
  const c = callout;
  return `
  <header class="ls-insp__head">
    <div>
      <p class="hb-kicker">${esc(c?.layer || topic?.layer || topic?.area || (slug?.startsWith('board-') ? 'Board' : 'Topic'))}</p>
      <h2 class="ls-insp__title" tabindex="-1">${esc(title)}</h2>
    </div>
    <button class="tk-button tk-button--ghost tk-button--icon" data-act="close" aria-label="Close inspector" data-tip="Close" data-kbd="Esc">✕</button>
  </header>
  <div class="ls-insp__body">
    ${topic?.short ? `<p class="ls-insp__short">${esc(topic.short)}</p>` : ''}
    ${c ? `<div class="ls-rule"><span class="pin">${c.n}</span><div><b>${esc(c.term)}</b><p>${esc(c.why)}</p><p class="ls-tok">${esc(c.tok)}</p></div></div>` : ''}
    ${size ? `<p class="ls-tok">${esc(size)}</p>` : ''}
    ${topic?.description ? `<p>${esc(topic.description)}</p>` : ''}
    ${list('Do', topic?.rules)}
    ${list('Never', topic?.dont)}
    ${topic?.tokens?.length ? `<h3 class="ls-sec">Tokens</h3><p class="ls-chips">${topic.tokens.map(t => `<code class="tk-code-inline">${esc(t)}</code>`).join('')}</p>` : ''}
    ${!topic && slug ? '<p class="ls-muted">The notes for this topic are still being written.</p>' : ''}
    ${!slug ? '<p class="ls-muted">This term has no topic page yet.</p>' : ''}
    ${rows?.length ? `<h3 class="ls-sec">${esc(rowsTitle)}</h3><div class="ls-rows">${rows.map(r => `<button class="ls-row" data-key="${esc(r.key)}"><span class="ls-row__label">${esc(r.label)}</span><span class="ls-row__sub">${esc(r.sub)}</span></button>`).join('')}</div>` : ''}
  </div>
  <footer class="ls-insp__foot">
    ${slug ? `<a class="tk-button tk-button--primary" href="#/topic/${esc(slug)}" data-act="open">Open full page</a>` : ''}
    ${canTour ? '<button class="tk-button tk-button--secondary" data-act="tour">Tour this screen</button>' : ''}
  </footer>`;
}
