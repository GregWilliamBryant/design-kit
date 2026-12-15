/** Data loading (cached) and safe localStorage. */
const cache = new Map();
export function loadText(path) {
  if (!cache.has(path)) cache.set(path, fetch(path).then(r => { if (!r.ok) { cache.delete(path); throw new Error(`${r.status} ${path}`); } return r.text(); }));
  return cache.get(path);
}
export const loadJSON = path => loadText(path).then(JSON.parse);

let topicsPromise;
/** All topics merged from data/topics/*.json as {slug: topic}; each topic gets .slug. */
export function loadTopics() {
  topicsPromise ??= loadJSON('data/topics/index.json').then(async files => {
    const parts = await Promise.all(files.map(f => loadJSON(`data/topics/${f}`)));
    const all = Object.assign({}, ...parts);
    for (const [slug, t] of Object.entries(all)) t.slug = slug;
    return all;
  });
  return topicsPromise;
}
export const loadMap = () => loadJSON('data/map.json');

export const pref = {
  get(key, fallback) { try { const v = localStorage.getItem('tkhb.' + key); return v === null ? fallback : JSON.parse(v); } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem('tkhb.' + key, JSON.stringify(value)); } catch { /* storage blocked */ } }
};
