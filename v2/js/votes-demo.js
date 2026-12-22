// ΜΟΝΟ για το demo: ψεύτικα νούμερα και αποθήκευση στον browser. Δεν φορτώνεται ποτέ στην κανονική σελίδα.
const KEY = 'vk_awards_26_', mem = {};
const ls = {
  get(k) { try { return localStorage.getItem(KEY + k); } catch { return mem[k] ?? null; } },
  set(k, v) { try { localStorage.setItem(KEY + k, v); } catch { mem[k] = v; } },
  del(k) { try { localStorage.removeItem(KEY + k); } catch { delete mem[k]; } },
};
// λίγοι υποψήφιοι μαζεύουν τις περισσότερες ψήφους, όπως στην πραγματικότητα
const seed = (slug, i) => { let h = 2166136261; for (const ch of slug + i) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); const r = (h >>> 0) / 4294967296; return Math.round(40 + 5200 * r ** 4); };
// οι ψεύτικες ψήφοι ανοίγουν από τον πίνακα DEMO. Αλλιώς η ψηφοφορία ξεκινά από το μηδέν
const fake = () => ls.get('fake') === '1';
const extra = slug => JSON.parse(ls.get('n_' + slug) || '{}');

export const load = async () => {};
export const status = slug => ls.get('s_' + slug) || 'open';
export const counts = async (slug, n) => { const x = extra(slug); return Array.from({ length: n }, (_, i) => (fake() ? seed(slug, i) : 0) + (x[i] || 0)); };
export const order = async (slug, n) => { const g = {}; (await counts(slug, n)).forEach((v, i) => { if (v) (g[v] ||= []).push(i); }); return Object.keys(g).sort((a, b) => b - a).map(v => g[v]); };
export async function vote(slug, id, n) {
  if (status(slug) !== 'open') throw Object.assign(Error('closed'), { closed: true });
  const x = extra(slug); x[id] = (x[id] || 0) + 1; ls.set('n_' + slug, JSON.stringify(x));
  return counts(slug, n);
}
export const setStatus = (slug, s) => ls.set('s_' + slug, s);
export function reset(slugs) { for (const s of slugs) { ls.del('s_' + s); ls.del('n_' + s); document.cookie = `${KEY}${s}=; max-age=0; path=/`; } }
