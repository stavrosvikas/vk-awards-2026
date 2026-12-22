// Widget για την αρχική του vinteoklamp.gr. Όλο το widget είναι ένας σύνδεσμος: ανοίγει την αρχική των Awards σε όλο το παράθυρο, και εκεί διαλέγεις ταινία ή σειρά.
// Ενσωμάτωση: <iframe src=".../widget.html" style="width:100%;border:0;display:block" title="ΒΙΝΤΕΟ ΚΛΑΜΠ Awards 2026"></iframe>
// Το iframe μαθαίνει το ύψος του με postMessage {vkAwardsHeight: px}: δες README.
import { CATEGORIES, SPONSOR, PAGE_URL } from './config.js';
import * as V from './votes.js';
import { start, scan } from './shapes.js';
import { strokes } from './strokes.js';
import { waveLogo } from './logo.js';
import { glassTitle } from './title-fx.js';
import { wheel, head, fit, inner } from './app-poster.js';

const app = document.getElementById('app'), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const demo = new URLSearchParams(location.search).has('demo');
const plain = demo && new URLSearchParams(location.search).has('xoris-xorigo'); // το demo χωρίς χορηγό
const href = demo ? 'demo/' + (plain ? '?xoris-xorigo' : '') : PAGE_URL; // στο demo ανοίγει τη σελίδα δοκιμής
const S = plain ? null : SPONSOR;
const byName = (a, b) => a.title.localeCompare(b.title, 'en', { sensitivity: 'base', numeric: true });
// εικονίδια του κουμπιού: βέλος (ψήφισε, νικητές), μπάρες (δες πώς πάει), λουκέτο (σύντομα)
const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ARROW = svg('<path d="M9 5l7 7-7 7"/>'), BARS = svg('<path d="M6 19v-6M12 19V5M18 19v-9"/>'), LOCK = svg('<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>');
await V.load();
// ένα κοινό κουμπί: όσο μένει έστω μία κατηγορία να ψηφίσεις γράφει «Ψήφισε»
const has = f => CATEGORIES.some(k => f(V.status(k.slug), V.myVote(k.slug)));
const [label, icon, cls] = has((s, m) => s === 'open' && m === null) ? ['Ψήφισε', ARROW + ARROW, ''] : has(s => s === 'open') ? ['Δες πώς πάει', BARS, 'seen'] : has(s => s === 'closed') ? ['Νικητές', ARROW + ARROW, ''] : ['Σύντομα', LOCK, 'off'];
app.innerHTML = `<a class="box ${S ? 'has-by' : 'no-by'}" href="${esc(href)}" target="_top">
  <i class="blob ws-a" data-shape="${S ? 'flame' : 'star'}" data-tone="pink" data-rot="${S ? 8 : -12}" ${S ? '' : 'data-face'}></i>
  <i class="blob ws-b" data-shape="bolt" data-tone="blue" data-rot="-8"></i>
  <div class="mark"><canvas class="vk-logo" role="img" aria-label="ΒΙΝΤΕΟ ΚΛΑΜΠ"></canvas><canvas class="aw-logo" role="img" aria-label="Awards 2026"></canvas>
  ${S ? `<p class="by"><span>Powered by</span>${S.logo ? `<img ${S.size ? `width="${S.size[0]}" height="${S.size[1]}"` : ''} src="${esc(S.logo)}" alt="${esc(S.name)}">` : `<span class="ph-logo">${esc(S.name)}</span>`}</p>` : ''}</div>
  <span class="cta ${cls}"><b>${label}</b><i aria-hidden="true">${icon}</i></span>
  <div class="pick2">${CATEGORIES.map(k => `<div class="cat tone-${k.tone}">${head(k)}${inner(k)}${wheel(k)}</div>`).join('')}</div></a>`;
start(document.getElementById('back'), document.getElementById('front')); scan();
waveLogo(app.querySelector('.vk-logo')); glassTitle(app.querySelector('.aw-logo')); fit(app.querySelector('.pick2'), true); 
// το ρεύμα περνάει μόνο από το εξωτερικό πλαίσιο: οι δύο κάρτες μένουν ήσυχες
strokes(document.getElementById('root'), [document.getElementById('root')], '::before', null, true);
// το κουμπί δεν έχει δικό του gradient: δείχνει το κομμάτι του gradient του πλαισίου που βρίσκεται ακριβώς από πάνω του
const wg = document.getElementById('root'), cta = app.querySelector('.cta');
const align = () => { const a = wg.getBoundingClientRect(), b = cta.getBoundingClientRect(); cta.style.setProperty('--gw', a.width + 'px'); cta.style.setProperty('--gx', a.left - b.left + 'px'); };
new ResizeObserver(align).observe(wg); align();
// τα σχήματα στις κάρτες ακολουθούν τη θέση του τίτλου
for (const c of app.querySelectorAll('.cat')) { const h = c.querySelector('.head'), put = () => c.style.setProperty('--ht', h.offsetTop + h.offsetHeight + 'px'); new ResizeObserver(put).observe(h); put(); }
// στέλνει το ύψος στη σελίδα που το φιλοξενεί
const tell = () => parent !== window && parent.postMessage({ vkAwardsHeight: Math.ceil(document.getElementById('root').getBoundingClientRect().height) }, '*');
new ResizeObserver(tell).observe(document.getElementById('root')); tell();
// γυρνώντας με το «πίσω» μετά την ψήφο, το κουμπί πρέπει να δείχνει τη νέα κατάσταση
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
