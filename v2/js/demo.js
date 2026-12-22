// Πίνακας δοκιμής, μόνο στο demo/: κατάσταση κάθε κατηγορίας, χορηγός, και «από την αρχή»
import * as C from './config.js';
const KEY = 'vk_awards_26_';
// η έκδοση χωρίς χορηγό έχει ?xoris-xorigo στη διεύθυνση, και το κρατάνε όλα τα links του demo
const NO = 'xoris-xorigo', sp = !new URLSearchParams(location.search).has(NO), q = sp ? '' : '?' + NO;
if (!sp) window.VK_SPONSOR = null;
const bar = localStorage.getItem(KEY + 'bar') !== '0'; if (bar) document.documentElement.dataset.demo = 'bar';
const { CATEGORIES } = C;
const { status, setStatus, reset } = await import('./votes-demo.js');
// οι σελίδες δουλεύουν με ?k=, οπότε τα links μένουν μέσα στο demo/
document.addEventListener('click', e => { const a = e.target.closest('a[href]'); if (!a || a.target) return; const h = a.getAttribute('href'); if (h.startsWith('?') || h === './') { e.preventDefault(); history.pushState(0, '', 'demo/' + (h === './' ? q : h + (sp ? '' : '&' + NO))); dispatchEvent(new Event('awards:refresh')); } });
addEventListener('popstate', () => dispatchEvent(new Event('awards:refresh')));
await import('./app.js');
const d = document.createElement('details'), refresh = () => dispatchEvent(new Event('awards:refresh')); d.className = 'dev';
const draw = () => d.querySelectorAll('select').forEach(s => s.value = status(s.dataset.s));
d.innerHTML = `<summary>DEMO</summary><nav class="go"><a href="./">Αρχική</a>${CATEGORIES.map(k => `<a href="?k=${k.slug}">${k.title}</a>`).join('')}<a href="demo/home.html${q}" target="_top">Widget στην αρχική του site</a></nav><p>Ό,τι ψηφίζεις ή αλλάζεις εδώ το βλέπεις μόνο εσύ.</p>${CATEGORIES.map(k => `<label>${k.title}<select data-s="${k.slug}"><option value="locked">Κλειδωμένη</option><option value="open">Ανοιχτή</option><option value="closed">Έκλεισε</option></select></label>`).join('')}<label>Με ψεύτικες ψήφους<input type="checkbox" data-c="fake" ${localStorage.getItem(KEY + 'fake') === '1' ? 'checked' : ''}></label><label>Με χορηγό<input type="checkbox" data-c="sponsor" ${sp ? 'checked' : ''}></label><label>Μπάρα του site<input type="checkbox" data-c="bar" ${bar ? 'checked' : ''}></label><button type="button">Από την αρχή</button><p>«Από την αρχή»: σβήνει τις ψήφους σου, οπότε η λίστα ξαναβγαίνει στην αρχική σειρά.</p>`;
d.onchange = e => { if (e.target.dataset.c === 'sponsor') { const u = new URL(location); e.target.checked ? u.searchParams.delete(NO) : u.searchParams.set(NO, ''); location.href = u; return; } if (e.target.type === 'checkbox') { localStorage.setItem(KEY + e.target.dataset.c, e.target.checked ? '1' : '0'); location.reload(); return; } setStatus(e.target.dataset.s, e.target.value); refresh(); };
d.querySelector('button').onclick = () => { reset(CATEGORIES.map(k => k.slug)); draw(); refresh(); };
d.querySelector('.go').addEventListener('click', () => { d.open = false; });
draw(); document.body.append(d);
// η μπάρα του vinteoklamp.gr με τις πραγματικές της διαστάσεις: μικραίνει μετά τα 50px και μεγαλώνει ξανά μόνο στην κορυφή
if (bar) {
  const b = document.createElement('div'); b.className = 'fake-bar'; b.innerHTML = '<i></i><a href="demo/home.html' + q + '" aria-label="Πίσω στην αρχική του site"><img src="img/logo_line.svg" alt=""></a><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>'; document.body.prepend(b);
  const size = () => { if (scrollY > 50) b.classList.add('small'); else if (scrollY < 5) b.classList.remove('small'); }; addEventListener('scroll', size, { passive: true }); size();
}
