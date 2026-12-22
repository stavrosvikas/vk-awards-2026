// Πίνακας δοκιμής, μόνο στο demo/: κατάσταση κάθε κατηγορίας, χορηγός, και «από την αρχή»
import * as C from './config.js';
const KEY = 'vk_awards_26_';
const sp = localStorage.getItem(KEY + 'sponsor') === '1';
// στο demo ο χορηγός ανοίγει από τον πίνακα, με προσωρινό λογότυπο
if (sp) window.VK_SPONSOR = { name: 'ΛΟΓΟΤΥΠΟ ΧΟΡΗΓΟΥ' };
const { CATEGORIES } = C;
const { status, setStatus, reset } = await import('./votes-demo.js');
// οι σελίδες δουλεύουν με ?k=, οπότε τα links μένουν μέσα στο demo/
document.addEventListener('click', e => { const a = e.target.closest('a[href]'); if (!a || a.target) return; const h = a.getAttribute('href'); if (h.startsWith('?') || h === './') { e.preventDefault(); history.pushState(0, '', 'demo/' + (h === './' ? '' : h)); dispatchEvent(new Event('awards:refresh')); } });
addEventListener('popstate', () => dispatchEvent(new Event('awards:refresh')));
await import('./app.js');
const d = document.createElement('details'), refresh = () => dispatchEvent(new Event('awards:refresh')); d.className = 'dev';
const draw = () => d.querySelectorAll('select').forEach(s => s.value = status(s.dataset.s));
d.innerHTML = `<summary>DEMO</summary><nav class="go"><a href="./">Αρχική</a>${CATEGORIES.map(k => `<a href="?k=${k.slug}">${k.title}</a>`).join('')}<a href="demo/home.html" target="_top">Widget στην αρχική του site</a></nav><p>Ό,τι ψηφίζεις ή αλλάζεις εδώ το βλέπεις μόνο εσύ.</p>${CATEGORIES.map(k => `<label>${k.title}<select data-s="${k.slug}"><option value="locked">Κλειδωμένη</option><option value="open">Ανοιχτή</option><option value="closed">Έκλεισε</option></select></label>`).join('')}<label>Με ψεύτικες ψήφους<input type="checkbox" data-c="fake" ${localStorage.getItem(KEY + 'fake') === '1' ? 'checked' : ''}></label><label>Με χορηγό<input type="checkbox" data-c="sponsor" ${sp ? 'checked' : ''}></label><button type="button">Από την αρχή</button><p>«Από την αρχή»: σβήνει τις ψήφους σου, οπότε η λίστα ξαναβγαίνει στην αρχική σειρά.</p>`;
d.onchange = e => { if (e.target.type === 'checkbox') { localStorage.setItem(KEY + e.target.dataset.c, e.target.checked ? '1' : '0'); location.reload(); return; } setStatus(e.target.dataset.s, e.target.value); refresh(); };
d.querySelector('button').onclick = () => { reset(CATEGORIES.map(k => k.slug)); draw(); refresh(); };
d.querySelector('.go').addEventListener('click', () => { d.open = false; });
draw(); document.body.append(d);
