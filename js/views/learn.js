/** #/learn: vocabulary trainer. Modes see | find | say | cards | glossary. Keys 1-4, Enter for next. */
import { loadText, pref } from '../store.js';
import { esc, h } from '../ui.js';
import { NUMBERED, EXTRA, ALIKE, SYNONYMS, SAY_AS } from '../learn-data.js';

const MODES = [['see', 'See it, name it'], ['find', 'Name it, find it'], ['say', 'Say it right'], ['cards', 'Flashcards'], ['glossary', 'Glossary']];

let termsPromise;
function loadTerms() {
  termsPromise ??= loadText('bible/bible.md').then(md => {
    const found = [];
    for (const block of md.split(/^(?=### \d\d\. )/m).slice(1)) {
      const meta = NUMBERED[block.slice(4, 6)];
      const mock = block.match(/```html\n([\s\S]*?)\n```/);
      const short = block.match(/\*\*Short line:\*\* (.+)/);
      if (!meta || !mock || !short) continue;
      const [id, term, slug, width] = meta;
      found.push({ id, term, slug, width, short: short[1].trim(), mock: mock[1] });
    }
    return [...found, ...EXTRA];
  }).catch(err => { termsPromise = null; throw err; });
  return termsPromise;
}

const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const alike = (a, b) => a === b || ALIKE.some(g => g.includes(a) && g.includes(b));
const distractors = (all, answer) => {
  const out = [];
  for (const t of shuffle([...all])) if (out.length < 3 && [answer, ...out].every(o => !alike(o.id, t.id))) out.push(t);
  return out;
};
// The Depth mock carries its own answer in the labels.
const quizMock = t => t.id === 'depth' ? t.mock.replace(/>(Void|Deck|Floor|Lift|Float)</g, '>&nbsp;<') : t.mock;
const figure = (t, quiz = true) => `<div class="lv-fit" data-w="${t.width}" aria-hidden="true"><div class="lv-mock" inert style="width:${t.width}px">${quiz ? quizMock(t) : t.mock}</div></div>`;

/** Scale each mock down so it sits whole inside its stage. */
function fit(root) {
  root.querySelectorAll('.lv-fit').forEach(box => {
    const mock = box.firstElementChild;
    const w = Math.max(mock.offsetWidth, mock.scrollWidth), h_ = Math.max(mock.offsetHeight, mock.scrollHeight);
    if (!w || !h_ || !box.clientWidth) return;
    const s = Math.min(1, (box.clientWidth - 16) / w, (box.clientHeight - 16) / h_);
    mock.style.transform = `translate(-50%,-50%) scale(${s})`;
  });
}

export default {
  async mount(el, route, ctx) {
    const mode = MODES.some(m => m[0] === route.parts[0]) ? route.parts[0] : 'see';
    el.innerHTML = `<div class="hb-page lv">
      <header class="lv-head"><div><p class="hb-kicker">Vocabulary trainer</p><h1 class="hb-h1">Learn the words</h1></div>
        <div class="lv-progress"><span class="caption" data-score></span><div class="lv-bar"><i></i></div><button class="tk-button tk-button--ghost" data-reset>Reset progress</button></div></header>
      <nav class="tk-tabs lv-tabs" aria-label="Practice mode">${MODES.map(([id, label]) => `<a class="tk-tab${id === mode ? ' is-active' : ''}" href="#/learn/${id}"${id === mode ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
      <div class="lv-stage"></div></div>`;
    const stage = el.querySelector('.lv-stage');
    el.querySelector('.lv-tabs .is-active').scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const terms = await loadTerms();
    const byId = Object.fromEntries(terms.map(t => [t.id, t]));
    const progress = pref.get('learn', {});
    let question = null, lastId = null, streak = 0;

    const score = () => {
      const learned = terms.filter(t => (progress[t.id]?.s || 0) >= 2).length;
      el.querySelector('[data-score]').textContent = `${learned} of ${terms.length} learned`;
      el.querySelector('.lv-bar i').style.width = `${(learned / terms.length) * 100}%`;
    };
    const record = (id, right) => {
      const p = progress[id] ||= { r: 0, w: 0, s: 0 };
      if (right) { p.r++; p.s++; streak++; } else { p.w++; p.s = 0; streak = 0; }
      pref.set('learn', progress); score();
      ctx.status(streak > 1 ? `${streak} right in a row` : '');
    };
    /** Weak and unseen items come up more often; never the same one twice running. */
    const pick = (list, idOf) => {
      const pool = list.filter(x => idOf(x) !== lastId);
      const weights = pool.map(x => { const p = progress[idOf(x)]; return !p ? 4 : p.s >= 2 ? 1 : 3 + Math.min(p.w, 4); });
      let n = Math.random() * weights.reduce((a, b) => a + b, 0);
      const chosen = pool[weights.findIndex(w => (n -= w) <= 0)] || pool[0];
      lastId = idOf(chosen);
      return chosen;
    };
    const teach = t => `<a class="tk-link" href="#/topic/${t.slug}">Open the ${esc(t.term)} topic</a>`;

    function ask() {
      let answer, options, prompt, extra = '';
      if (mode === 'say') {
        const [wrong, id, why, fair = []] = pick(SYNONYMS, s => s[1]);
        answer = byId[id]; extra = why;
        // A word the learner could reasonably pick is never offered as a wrong answer.
        options = shuffle([answer, ...distractors(terms.filter(t => !fair.includes(t.id) && SYNONYMS.some(s => s[1] === t.id)), answer)]);
        prompt = `<div class="lv-say"><p class="caption">Someone wrote</p><p class="lv-wrong">“${esc(wrong)}”</p><p class="body">What is the Toolkit word?</p></div>`;
      } else {
        answer = pick(terms, t => t.id);
        options = shuffle([answer, ...distractors(terms, answer)]);
        prompt = mode === 'see'
          ? `<div class="lv-show">${figure(answer)}</div><p class="heading lv-q">What is this called?</p>`
          : `<div class="lv-say"><p class="caption">Find the picture of</p><p class="lv-term">${esc(answer.term)}</p><p class="body">${esc(answer.short)}</p></div>`;
      }
      const name = t => mode === 'say' ? SAY_AS[t.id] || t.term : t.term;
      question = { answer, extra, options, done: false, name };
      stage.innerHTML = `${prompt}<div class="lv-options ${mode === 'find' ? 'lv-pics' : 'lv-names'}">${options.map((t, i) => mode === 'find'
        // A div, not a button: mocks contain buttons and buttons cannot nest.
        ? `<div class="lv-pic" role="button" tabindex="0" data-i="${i}" aria-label="Picture ${i + 1}"><span class="tk-kbd">${i + 1}</span>${figure(t)}<span class="lv-cap" hidden>${esc(t.term)}</span></div>`
        : `<button class="tk-button tk-button--secondary lv-opt" data-i="${i}"><span class="tk-kbd">${i + 1}</span><span>${esc(name(t))}</span></button>`).join('')}</div>
        <div class="lv-result" role="status" aria-live="polite"></div>`;
      fit(stage);
    }

    function choose(i) {
      const q = question;
      if (!q || q.done || !q.options[i]) return;
      q.done = true;
      const chosen = q.options[i], right = chosen.id === q.answer.id;
      record(q.answer.id, right);
      stage.querySelectorAll('[data-i]').forEach(b => {
        const t = q.options[+b.dataset.i];
        b.classList.toggle('is-right', t.id === q.answer.id);
        b.classList.toggle('is-wrong', t.id === chosen.id && !right);
        b.setAttribute('aria-disabled', 'true');
        const cap = b.querySelector('.lv-cap'); if (cap) cap.hidden = false;
      });
      stage.querySelector('.lv-result').innerHTML = `<div class="tk-panel lv-feedback">
        <span class="tk-status tk-status--${right ? 'success' : 'danger'}">${right ? 'Right' : 'Not quite'}</span>
        <p class="body">${right ? '' : mode === 'find' ? `That is the ${esc(chosen.term)}. ` : ''}<b>${esc(q.name(q.answer))}.</b> ${esc(q.extra || q.answer.short)}</p>
        <p class="notice">${teach(q.answer)}${!right && mode !== 'find' ? ` · ${teach(chosen)}` : ''}</p>
        <button class="tk-button tk-button--primary" data-next>Next question</button></div>`;
      const next = stage.querySelector('[data-next]');
      next.focus({ preventScroll: true }); next.scrollIntoView({ block: 'nearest' });
    }

    function card() {
      const t = pick(terms, x => x.id);
      question = { answer: t, flipped: false };
      stage.innerHTML = `<div class="tk-panel lv-card"><div class="lv-show">${figure(t)}</div>
        <div class="lv-back" hidden><p class="lv-term">${esc(t.term)}</p><p class="body">${esc(t.short)}</p><p class="notice">${teach(t)}</p></div>
        <div class="lv-actions"><button class="tk-button tk-button--primary" data-flip>Show answer</button></div></div>
        <p class="caption lv-hint">Enter shows the answer, then 1 for “I knew it” or 2 for “Not yet”.</p>`;
      fit(stage);
    }
    function flip() {
      if (question.flipped) return;
      question.flipped = true;
      stage.querySelector('.lv-back').hidden = false;
      stage.querySelector('.lv-show').innerHTML = figure(question.answer, false); fit(stage);
      stage.querySelector('.lv-actions').innerHTML = `<button class="tk-button tk-button--secondary" data-knew="1"><span class="tk-kbd">1</span>I knew it</button><button class="tk-button tk-button--secondary" data-knew="0"><span class="tk-kbd">2</span>Not yet</button>`;
    }
    const knew = right => { record(question.answer.id, right); card(); };

    function glossary() {
      const never = id => SYNONYMS.filter(s => s[1] === id).map(s => s[0]);
      stage.innerHTML = `<input class="tk-input lv-filter" type="search" placeholder="Filter terms, rules or wrong words" aria-label="Filter glossary">
        <div class="lv-gloss">${terms.map(t => `<article class="tk-panel" data-text="${esc([t.term, t.short, ...never(t.id)].join(' ').toLowerCase())}">
          <div class="lv-show">${figure(t, false)}</div><h2 class="heading">${esc(t.term)}</h2><p class="notice">${esc(t.short)}</p>
          ${never(t.id).length ? `<p class="caption">Never: ${esc(never(t.id).join(', '))}</p>` : ''}
          <p class="notice">${teach(t)}</p></article>`).join('')}</div>
        <p class="body lv-none" hidden>No term matches. Try a shorter word.</p>`;
      stage.querySelector('.lv-filter').addEventListener('input', e => {
        const q = e.target.value.trim().toLowerCase();
        let n = 0;
        stage.querySelectorAll('[data-text]').forEach(a => { a.hidden = !a.dataset.text.includes(q); n += !a.hidden; });
        stage.querySelector('.lv-none').hidden = n > 0;
        fit(stage);
      });
      fit(stage);
    }

    const start = mode === 'glossary' ? glossary : mode === 'cards' ? card : ask;
    score(); start();

    stage.addEventListener('click', e => {
      const b = e.target.closest('[data-i],button'); if (!b) return;
      if (b.hasAttribute('data-next')) ask();
      else if (b.hasAttribute('data-flip')) flip();
      else if (b.dataset.knew) knew(b.dataset.knew === '1');
      else if (b.dataset.i) choose(+b.dataset.i);
    });

    function confirmReset() {
      const d = h(`<dialog class="lv-dialog" data-view="learn"><h2 class="title">Reset progress?</h2><p class="notice">Every learned term goes back to new on this device.</p>
        <div class="lv-actions"><button class="tk-button tk-button--ghost tk-button--lg" value="keep">Keep progress</button><button class="tk-button tk-button--danger-confirm tk-button--lg" value="reset">Reset progress</button></div></dialog>`);
      document.getElementById('overlay').append(d);
      d.addEventListener('click', e => {
        const v = e.target.closest('button')?.value;
        if (v === 'reset') { Object.keys(progress).forEach(k => delete progress[k]); pref.set('learn', progress); streak = 0; score(); ctx.status(''); }
        if (v || e.target === d) d.close();
      });
      d.addEventListener('close', () => d.remove());
      d.showModal();
    }
    el.querySelector('[data-reset]').addEventListener('click', confirmReset);

    const onKey = e => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.target.closest?.('input,textarea,select,dialog')) return;
      if (mode === 'glossary' || !question) return;
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.lv-pic') && !question.done) { e.preventDefault(); return choose(+e.target.dataset.i); }
      const n = '1234'.indexOf(e.key);
      if (mode === 'cards') {
        if (question.flipped && (n === 0 || n === 1)) { e.preventDefault(); knew(n === 0); }
        else if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('button,a')) { e.preventDefault(); flip(); }
      } else if (n >= 0) { e.preventDefault(); choose(n); }
      else if (e.key === 'Enter' && question.done && !e.target.closest('button,a,[role="button"]')) { e.preventDefault(); ask(); }
    };
    document.addEventListener('keydown', onKey);
    const sizes = new ResizeObserver(() => fit(stage));
    sizes.observe(stage);
    document.fonts?.ready.then(() => fit(stage));
    return () => { document.removeEventListener('keydown', onKey); sizes.disconnect(); };
  },
  async crumbs(route) {
    const mode = MODES.find(m => m[0] === route.parts[0]);
    return [{ title: 'Learn the words', href: '#/learn' }, ...(mode ? [{ title: mode[1] }] : [])];
  }
};
