// Σύνδεση με τον server. Τα αιτήματα περιγράφονται στο README.md.
// Η διεύθυνση ορίζεται στο index.html: <meta name="awards-api" content="api/">
const API = new URL(document.querySelector('meta[name="awards-api"]')?.content || 'api/', document.baseURI).href;
let state = {};
const get = async path => { const r = await fetch(API + path); if (!r.ok) throw Error(r.status); return r.json(); };

// αν ο server δεν απαντά, μένει η τελευταία γνωστή κατάσταση. Στην αρχή αυτό σημαίνει όλες κλειδωμένες
export async function load() { try { state = (await get('state')).categories || {}; } catch {} }
export const status = slug => state[slug]?.status || 'locked';
export async function counts(slug, n) {
  if (state[slug]?.counts) return state[slug].counts;
  try { return (await get('results?k=' + encodeURIComponent(slug))).counts; } catch { return Array(n).fill(0); }
}
// όσες έχουν ψήφους, σε ομάδες με ίσες ψήφους. Μόνο η σειρά, ποτέ νούμερα: όποιος δεν έχει ψηφίσει δεν πρέπει να βλέπει ψήφους ούτε στο network
export async function order(slug) {
  try { return (await get('order?k=' + encodeURIComponent(slug))).order || []; } catch { return []; }
}
export async function vote(slug, id) {
  const r = await fetch(API + 'vote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ k: slug, id }) });
  if (r.status === 409) throw Object.assign(Error('closed'), { closed: true });
  if (!r.ok) throw Error(r.status);
  return (await r.json()).counts;
}
