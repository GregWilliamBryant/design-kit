/** In-app trail, so a page can tell whether you came forward or back, and a Back button can undo the way in. */
import { go } from './router.js';
import { icon } from './icons.js';
import { reducedMotion } from './ui.js';

const trail = [];
let dir = 'forward';
export const LEAVE_MS = 240;

/** Record each render's route. Returning to the one before the current page counts as going back. */
export function track(hash) {
  const n = trail.length;
  if (trail[n - 1] === hash) return;
  if (n > 1 && trail[n - 2] === hash) { trail.pop(); dir = 'back'; } else { trail.push(hash); dir = 'forward'; }
}
export const direction = () => dir;
export const canGoBack = () => trail.length > 1;

/** Play the way in backwards, then return to where you came from (or the fallback when you arrived by link). */
export function goBack(fallback) {
  const view = document.querySelector('#main .hb-view');
  const done = () => { if (canGoBack()) history.back(); else go(fallback); };
  if (reducedMotion() || !view) return done();
  view.classList.remove('hb-enter', 'hb-enter-back');
  view.classList.add('hb-leave');
  setTimeout(done, LEAVE_MS);
}

/** The persistent Back button: sits at the top of the page's own actions and stays while the page scrolls. */
export function backBar(fallback, where = 'the map') {
  return `<div class="hb-backbar"><button type="button" class="tk-button tk-button--secondary" data-back="${fallback}" data-tip="Back, reversing the way in" data-kbd="Alt ←">${icon('back', 18)}Back</button></div>`;
}
export function wireBack(root) {
  root.querySelector('[data-back]')?.addEventListener('click', e => goBack(e.currentTarget.dataset.back));
}
