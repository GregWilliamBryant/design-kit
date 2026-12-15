/** #/agents: how to point an AI coding agent at this repo, with a copy-ready prompt and a live starter. */
import { loadText, pref } from '../store.js';
import { esc, copy } from '../ui.js';

const FILES = [
  ['docs/agents/build-an-app.md', 'The single entry point an agent reads first.'],
  ['kit/index.html', 'Starter App shell, desktop to phone.'],
  ['kit/components.md', 'Exact markup and behaviour of every component.'],
  ['kit/rules.md', 'Do and never lists, generated from the topics.'],
  ['kit/tokens.css', 'Every colour, size and type role. Copied unchanged.'],
  ['kit/bundle.css', 'The tk-* components. Copied unchanged.'],
  ['kit/layout.css', 'Responsive shell, Dialog, Sheet, Table and Tab bar.'],
  ['kit/toolkit.js', 'Theme, floating layers, Toast, Tabs.'],
  ['kit/fonts.css', 'Self-hosted fonts in kit/fonts/.'],
  ['kit/tokens.json', 'The tokens as data.'],
  ['tools/check-app.py', 'Checks a finished app for violations.']
];

const prompt = path => `Build this web app using the Toolkit design language in ${path}.

Read ${path}/docs/agents/build-an-app.md first and follow it. Copy ${path}/kit/ into the project and start from its index.html. Use tk-* classes and tokens only, and the Toolkit words for every part. Do not invent style: if the spec is silent, ask me.

Before you finish, run python3 ${path}/tools/check-app.py <app folder> until it reports 0 errors, and look at the app at 390px and 1920x1080 in Night and Day. Then work through the checklist in docs/agents/build-an-app.md and tell me anything you could not meet.

The app: <describe what it does, who uses it, its Signature colour (mauve, teal, pink or blue)>.`;

const checklist = md => (md.split(/^## Checklist$/m)[1] || '').split(/^## /m)[0].split('\n').filter(l => l.startsWith('- [ ] ')).map(l => l.slice(6));
const inline = s => esc(s).replace(/`([^`]+)`/g, '<code class="tk-code-inline">$1</code>');

export default {
  async mount(el, route, ctx) {
    let path = pref.get('repoPath', '');
    const shown = () => path.trim().replace(/\/+$/, '') || '<path to design-kit>';
    el.innerHTML = `<div class="hb-page ag">
      <p class="hb-kicker">For agents</p><h1 class="hb-h1">Build with this design language</h1>
      <p class="hb-lead">Point a coding agent at this repo. It reads <b>docs/agents/build-an-app.md</b>, copies the kit and checks its own work.</p>

      <h2 class="hb-h2">1. Copy the prompt</h2>
      <label class="tk-field ag-path"><span>Where this repo is on your machine</span><input class="tk-input" data-path placeholder="/path/to/design-kit" value="${esc(path)}"></label>
      <pre class="tk-code-block ag-prompt" tabindex="0" data-prompt></pre>
      <p><button class="tk-button tk-button--primary" data-copy="prompt">Copy prompt</button></p>

      <h2 class="hb-h2">2. What it gets</h2>
      <ul class="ag-files">${FILES.map(([f, what]) => `<li><button class="tk-button tk-button--ghost ag-file" data-file="${f}" aria-expanded="false">${f}</button><span class="notice">${esc(what)}</span><a class="tk-link notice" href="${f}" target="_blank" rel="noopener">Open</a></li>`).join('')}</ul>
      <div class="ag-viewer" hidden><div class="ag-viewer__head"><span class="code-sm" data-name></span><button class="tk-button tk-button--secondary" data-copy="file">Copy file</button><button class="tk-button tk-button--ghost" data-close>Close</button></div><pre class="tk-code-block ag-source" tabindex="0"></pre></div>

      <h2 class="hb-h2">3. The starter, live</h2>
      <div class="ag-bar"><div class="tk-tabs" role="group" aria-label="Preview size"><button class="tk-tab is-active" data-size="desktop" aria-pressed="true">Desktop</button><button class="tk-tab" data-size="phone" aria-pressed="false">Phone</button></div>
        <a class="tk-button tk-button--secondary" href="kit/index.html" target="_blank" rel="noopener">Open the starter</a></div>
      <div class="ag-stage"><div class="ag-frame"><iframe src="kit/index.html" title="Live preview of the kit starter"></iframe></div></div>

      <h2 class="hb-h2">4. Checklist before delivery</h2>
      <ul class="ag-checks" data-checks></ul>
      <pre class="tk-code-block code-sm">python3 tools/check-app.py &lt;app folder&gt;</pre>
    </div>`;

    const $ = s => el.querySelector(s);
    const drawPrompt = () => { $('[data-prompt]').textContent = prompt(shown()); };
    drawPrompt();
    $('[data-path]').addEventListener('input', e => { path = e.target.value; pref.set('repoPath', path); drawPrompt(); });

    // The preview is rendered at its real width and scaled down to fit.
    const stage = $('.ag-stage'), frame = $('.ag-frame'), iframe = $('iframe');
    let size = 'desktop';
    const fit = () => {
      const [w, h] = size === 'phone' ? [390, 844] : [1280, 800];
      const s = Math.min(1, stage.clientWidth / w, size === 'phone' ? 640 / h : 1);
      iframe.style.width = `${w}px`; iframe.style.height = `${h}px`; iframe.style.transform = `scale(${s})`;
      frame.style.width = `${w * s}px`; frame.style.height = `${h * s}px`;
    };
    const sizes = new ResizeObserver(fit); sizes.observe(stage);
    const theme = () => iframe.contentWindow?.TK?.setTheme(document.documentElement.dataset.theme);
    iframe.addEventListener('load', theme);
    const themes = new MutationObserver(theme);
    themes.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    let source = '', current = null;
    const viewer = $('.ag-viewer');
    const closeFile = () => { viewer.hidden = true; current = null; el.querySelectorAll('[data-file]').forEach(b => b.setAttribute('aria-expanded', 'false')); };
    async function show(file, button) {
      if (current === file) return closeFile();
      closeFile();
      current = file;
      button.setAttribute('aria-expanded', 'true');
      try { source = await loadText(file); } catch (err) { source = `Could not load ${file}: ${err.message}`; }
      if (current !== file) return;
      $('[data-name]').textContent = file;
      $('.ag-source').textContent = source;
      viewer.hidden = false;
      viewer.scrollIntoView({ block: 'nearest' });
    }

    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.copy) copy(b.dataset.copy === 'prompt' ? prompt(shown()) : source, b.dataset.copy === 'prompt' ? 'Prompt copied' : 'File copied');
      else if (b.dataset.file) show(b.dataset.file, b);
      else if (b.hasAttribute('data-close')) closeFile();
      else if (b.dataset.size) {
        size = b.dataset.size;
        el.querySelectorAll('[data-size]').forEach(t => { const on = t === b; t.classList.toggle('is-active', on); t.setAttribute('aria-pressed', String(on)); });
        fit();
      }
    });

    try {
      $('[data-checks]').innerHTML = checklist(await loadText('docs/agents/build-an-app.md')).map(item => `<li class="body">${inline(item)}</li>`).join('');
    } catch {
      $('[data-checks]').innerHTML = '<li class="body">Could not load the checklist. Read docs/agents/build-an-app.md.</li>';
    }
    ctx.status(`${FILES.length} files`);
    return () => { sizes.disconnect(); themes.disconnect(); };
  },
  async crumbs() { return [{ title: 'For agents' }]; }
};
