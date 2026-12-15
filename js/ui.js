/** Shared UI helpers: escaping, DOM, tooltips, toast and notice tray, clipboard. */
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** h('<div>…</div>') returns the first element. */
export function h(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const notices = [];
export function toast(title, message = '') {
  notices.unshift({ title, message, time: new Date().toTimeString().slice(0, 5) });
  const count = document.getElementById('bell-count'); if (count) count.textContent = notices.length;
  document.querySelector('.hb-toast')?.remove();
  const el = h(`<div class="tk-toast hb-toast" role="status"><div><div class="tk-toast__title">${esc(title)}</div><div class="tk-toast__msg">${esc(message)}</div></div></div>`);
  document.getElementById('overlay').append(el);
  setTimeout(() => el.remove(), 3500);
}
export function toggleTray() {
  const open = document.querySelector('.hb-tray'); if (open) return open.remove();
  const rows = notices.map(n => `<div class="tk-notice-row"><span></span><div><div class="tk-notice-row__title">${esc(n.title)}</div><div class="tk-notice-row__msg">${esc(n.message)}</div></div><span class="tk-notice-row__time">${n.time}</span></div>`).join('');
  document.getElementById('overlay').append(h(`<div class="tk-notice-tray hb-tray"><div class="tk-notice-tray__head"><span class="heading">Notices</span></div><div class="tk-notice-tray__body">${rows || '<p style="color:var(--text-muted);padding:0 16px">No notices yet.</p>'}</div></div>`));
}
export async function copy(text, label = 'Copied') {
  try { await navigator.clipboard.writeText(text); toast(label, 'It is on your clipboard.'); }
  catch { toast('Copy failed', 'Your browser blocked the clipboard. Select the text and copy it.'); }
}
/** Any element with data-tip gets a Toolkit Tooltip (400ms hover, or focus). data-kbd adds a keycap. */
export function initTooltips() {
  let timer, tip;
  const hide = () => { clearTimeout(timer); tip?.remove(); tip = null; };
  const show = el => {
    hide();
    timer = setTimeout(() => {
      if (!el.isConnected) return;
      tip = h(`<span class="tk-tooltip hb-tip" role="tooltip">${esc(el.dataset.tip)}${el.dataset.kbd ? `<span class="tk-kbd">${esc(el.dataset.kbd)}</span>` : ''}</span>`);
      document.body.append(tip);
      const r = el.getBoundingClientRect(), t = tip.getBoundingClientRect();
      tip.style.left = Math.max(4, Math.min(innerWidth - t.width - 4, r.left + r.width / 2 - t.width / 2)) + 'px';
      tip.style.top = (r.bottom + t.height + 8 > innerHeight ? r.top - t.height - 6 : r.bottom + 6) + 'px';
    }, 400);
  };
  const on = e => { if (e.pointerType === 'touch') return; const el = e.target.closest?.('[data-tip]'); if (el) show(el); };
  const off = e => { if (e.target.closest?.('[data-tip]')) hide(); };
  document.addEventListener('pointerover', on); document.addEventListener('focusin', on);
  document.addEventListener('pointerout', off); document.addEventListener('focusout', off);
  document.addEventListener('pointerdown', hide); addEventListener('hashchange', hide);
}
