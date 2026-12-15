/* Toolkit kit behaviour: theme, floating layers, Sheets, Dialog, Tooltip, Peek, Toast, Notice tray, Tabs.
   Plain script, no dependencies, no build. Everything is wired with data- attributes (see components.md).
   Public: TK.toast({status,title,message}), TK.open(id, trigger), TK.close(), TK.setTheme('dark'|'light'). */
(() => {
  'use strict';
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const phone = () => matchMedia('(max-width: 639px)').matches;
  const narrow = () => matchMedia('(max-width: 1099px)').matches;
  const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* storage blocked */ } } };

  /* ---------- Theme: Night is the default; follow the system on first visit only ---------- */
  function setTheme(theme) {
    root.dataset.theme = theme;
    store.set('tk.theme', theme);
    $$('[data-tk-theme]').forEach(b => b.setAttribute('aria-label', theme === 'dark' ? 'Switch to Day' : 'Switch to Night'));
  }
  setTheme(store.get('tk.theme') || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));

  /* ---------- Floating layers: one at a time ---------- */
  let layer = null, trigger = null, scrim = null;

  function close(refocus = true) {
    hideHover();
    scrim?.remove(); scrim = null;
    if (!layer) return;
    const was = layer, from = trigger;
    layer = trigger = null;
    if (was.matches('.tk-tool-window, .tk-inspector')) was.classList.remove('is-open');
    else { was.hidden = true; was.classList.remove('is-sheet'); }
    from?.setAttribute('aria-expanded', 'false');
    if (refocus && from?.isConnected) from.focus({ preventScroll: true });
  }

  function addScrim() {
    scrim = document.createElement('div');
    scrim.className = 'tk-scrim';
    document.body.append(scrim);
  }

  /** Place next to the trigger: Nav menu right of the Side rail, others under (or above) their trigger. */
  function place(el, from, at) {
    el.style.left = el.style.top = '';
    if (el.classList.contains('tk-notice-tray') || phone()) return;
    const r = from?.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
    let x, y;
    if (at) ({ x, y } = at);
    else if (el.classList.contains('tk-nav-menu')) { x = r.right + 12; y = r.top; }
    else { x = r.left; y = r.bottom + 6; if (x + w > innerWidth - 8) x = r.right - w; if (y + h > innerHeight - 8) y = r.top - h - 6; }
    el.style.left = `${Math.max(8, Math.min(x, innerWidth - w - 8))}px`;
    el.style.top = `${Math.max(8, Math.min(y, innerHeight - h - 8))}px`;
  }

  function open(id, from = null, at = null) {
    const el = document.getElementById(id);
    if (!el) return;
    if (layer === el && !at) return close();
    close(false);
    layer = el; trigger = from;
    el.hidden = false;
    from?.setAttribute('aria-expanded', 'true');
    if (phone()) { if (!el.classList.contains('tk-notice-tray')) el.classList.add('is-sheet'); addScrim(); }
    place(el, from, at);
    el.classList.add(el.classList.contains('tk-notice-tray') ? 'tk-anim-rise' : 'tk-anim-pop');
    (el.querySelector('[autofocus], input, [role="menuitem"]') || el.querySelector('button, a'))?.focus({ preventScroll: true });
  }

  /* Tool window and Inspector: columns on wide screens, floating or Sheet when narrow. */
  function togglePane(id, from) {
    const el = document.getElementById(id);
    if (!el) return;
    if (narrow()) {
      if (layer === el) return close();
      close(false);
      layer = el; trigger = from;
      el.classList.add('is-open');
      if (phone()) addScrim();
      el.querySelector('button, a, input')?.focus({ preventScroll: true });
    } else {
      close(false);
      if (el.classList.contains('tk-inspector')) el.classList.toggle('is-open');
      else el.classList.toggle('is-closed');
    }
    const shown = el.classList.contains('tk-inspector') || narrow() ? el.classList.contains('is-open') : !el.classList.contains('is-closed');
    $$(`[data-tk-pane="${id}"]`).forEach(b => b.setAttribute('aria-expanded', String(shown)));
  }

  /* ---------- Tooltip (400ms) and Peek (700ms): pointer and focus only, dropped on touch ---------- */
  let tipTimer, peekTimer, tip = null, peek = null;
  function hideHover() {
    clearTimeout(tipTimer); clearTimeout(peekTimer);
    tip?.remove(); tip = null;
    if (peek) { peek.hidden = true; peek = null; }
  }
  function hover(el) {
    hideHover();
    if (phone() || layer?.contains(el)) return;
    if (el.dataset.tip) tipTimer = setTimeout(() => {
      tip = document.createElement('span');
      tip.className = 'tk-tooltip';
      tip.role = 'tooltip';
      tip.textContent = el.dataset.tip;
      if (el.dataset.kbd) { const k = document.createElement('span'); k.className = 'tk-kbd'; k.textContent = el.dataset.kbd; tip.append(k); }
      document.body.append(tip);
      const r = el.getBoundingClientRect(), t = tip.getBoundingClientRect();
      let x = r.left + r.width / 2 - t.width / 2, y = r.bottom + 6;
      if (r.right > innerWidth - 64) { x = r.left - t.width - 8; y = r.top + (r.height - t.height) / 2; }
      else if (r.left < 64) { x = r.right + 8; y = r.top + (r.height - t.height) / 2; }
      tip.style.left = `${Math.max(4, Math.min(innerWidth - t.width - 4, x))}px`;
      tip.style.top = `${Math.min(y, innerHeight - t.height - 4)}px`;
    }, 400);
    if (el.dataset.tkPeek && !layer) peekTimer = setTimeout(() => {
      tip?.remove(); tip = null;
      peek = document.getElementById(el.dataset.tkPeek);
      if (!peek) return;
      peek.hidden = false;
      peek.classList.add('tk-anim-pop');
      const r = el.getBoundingClientRect();
      peek.style.left = `${r.left - peek.offsetWidth - 8}px`;
      peek.style.top = `${Math.max(8, Math.min(r.top, innerHeight - peek.offsetHeight - 8))}px`;
    }, 700);
  }

  /* ---------- Toast and Notice tray ---------- */
  const ICONS = { success: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM8 12l3 3 5-6', attention: 'M12 4 3 20h18L12 4zM12 10v4M12 17h.01', danger: 'M12 4 3 20h18L12 4zM12 10v4M12 17h.01', done: 'M5 12l4 4 10-10' };
  const WORD = { success: 'Success', attention: 'Attention', danger: 'Failed', done: 'Done' };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const svg = status => `<span style="color:var(--${status}-fg)" role="img" aria-label="${WORD[status]}"><svg class="tk-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[status]}"/></svg></span>`;

  function unread() {
    const n = $$('.tk-notice-row.is-unread').length;
    $$('[data-tk-unread]').forEach(e => { e.textContent = n; });
    $$('[data-tk-unread-dot]').forEach(e => { e.hidden = !n; });
  }
  function toast({ status = 'success', title, message = '' }) {
    $('.tk-toast')?.remove();
    const el = document.createElement('div');
    el.className = 'tk-toast tk-anim-pop';
    el.role = 'status';
    el.innerHTML = `${svg(status)}<div><div class="tk-toast__title">${esc(title)}</div><div class="tk-toast__msg">${esc(message)}</div></div>`;
    document.body.append(el);
    setTimeout(() => el.remove(), 5000);
    // Every Toast is also saved in the Notice tray.
    const today = $('[data-tk-today]');
    if (today) {
      const row = document.createElement('div');
      row.className = 'tk-notice-row is-unread';
      row.innerHTML = `${svg(status)}<div><div class="tk-notice-row__title">${esc(title)}</div><div class="tk-notice-row__msg">${esc(message)}</div></div><span class="tk-notice-row__time">${new Date().toTimeString().slice(0, 5)}</span>`;
      today.after(row);
    }
    unread();
  }

  /* ---------- Events ---------- */
  document.addEventListener('click', e => {
    const hit = s => e.target.closest(s);
    let el;
    hideHover();
    // A click anywhere on a Table row presses its .tk-cell-action.
    if (!layer && !hit('a, button, input, label') && (el = hit('tr')?.querySelector('.tk-cell-action'))) return el.click();
    if ((el = hit('[data-tk-open]'))) return open(el.dataset.tkOpen, el);
    if ((el = hit('[data-tk-pane]'))) return togglePane(el.dataset.tkPane, el);
    if ((el = hit('[data-tk-dialog]'))) { close(false); return document.getElementById(el.dataset.tkDialog)?.showModal(); }
    if (hit('[data-tk-theme]')) return setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    if (hit('[data-tk-read]')) { $$('.tk-notice-row.is-unread').forEach(r => r.classList.remove('is-unread')); return unread(); }
    if ((el = hit('[data-tk-toast]'))) toast({ status: el.dataset.tkStatus, title: el.dataset.tkToast, message: el.dataset.tkMessage });
    if ((el = hit('[data-tk-close]'))) { const d = el.closest('dialog'); return d ? d.close() : close(); }
    if (e.target.tagName === 'DIALOG') return e.target.close(); // click on the backdrop
    if ((el = hit('[role="tab"]'))) return selectTab(el);
    if ((el = hit('[data-tk-select]'))) {
      $$('[data-tk-select]', el.parentElement).forEach(x => { x.classList.toggle('is-selected', x === el); x.setAttribute('aria-current', String(x === el)); });
      if (layer?.contains(el)) close();
      return;
    }
    if (!layer) return;
    if (layer.contains(e.target)) { if (hit('[role="menuitem"]')) close(); }
    else close(false); // outside click, or the Scrim
  });
  document.addEventListener('contextmenu', e => {
    const el = e.target.closest('[data-tk-context]');
    if (!el || phone()) return;
    e.preventDefault();
    open(el.dataset.tkContext, el, { x: e.clientX, y: e.clientY });
  });

  function selectTab(tab) {
    const list = tab.closest('[role="tablist"]');
    $$('[role="tab"]', list).forEach(t => {
      const on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
    });
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (layer || tip || peek) { e.preventDefault(); close(); } return; }
    const tab = e.target.closest?.('[role="tab"]');
    if (tab && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      const tabs = $$('[role="tab"]', tab.closest('[role="tablist"]'));
      const next = tabs[(tabs.indexOf(tab) + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      next.focus(); return selectTab(next);
    }
    if (layer && layer.contains(e.target) && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      const items = $$('button, a, input', layer).filter(x => x.offsetParent && !x.disabled);
      if (!items.length) return;
      e.preventDefault();
      const i = items.indexOf(document.activeElement);
      items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
    }
  });

  const hoverTarget = e => e.target.closest?.('[data-tip], [data-tk-peek]');
  document.addEventListener('pointerover', e => { const el = hoverTarget(e); if (el && e.pointerType !== 'touch' && !el.contains(e.relatedTarget)) hover(el); });
  document.addEventListener('pointerout', e => { const el = hoverTarget(e); if (el && !el.contains(e.relatedTarget)) hideHover(); });
  document.addEventListener('focusin', e => { const el = hoverTarget(e); if (el && e.target.matches(':focus-visible')) hover(el); });
  document.addEventListener('focusout', e => { if (hoverTarget(e)) hideHover(); });
  // Layers are positioned once, so close them if the layout changes under them.
  let width = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== width) { width = innerWidth; close(false); } });

  // Ultrawide and 4K add a column: the Inspector starts open.
  const inspector = $('.tk-shell > .tk-inspector');
  if (inspector && innerWidth >= 2560) inspector.classList.add('is-open');

  unread();
  window.TK = { toast, open, close, setTheme };
})();
