/** Hash routes: #/name/part/part?key=value */
export function parse(hash = location.hash) {
  const [path, qs = ''] = hash.replace(/^#\/?/, '').split('?');
  const parts = path.split('/').filter(Boolean).map(decodeURIComponent);
  return { name: parts[0] || 'map', parts: parts.slice(1), query: Object.fromEntries(new URLSearchParams(qs)), hash: '#/' + path };
}
export const go = hash => { location.hash = hash; };
