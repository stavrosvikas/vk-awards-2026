// Widget για την αρχική του vinteoklamp.gr. Τα κουμπιά ανοίγουν τη σελίδα της ψηφοφορίας σε όλο το παράθυρο.
// Ενσωμάτωση: <iframe src=".../widget.html" style="width:100%;border:0;display:block" title="ΒΙΝΤΕΟ ΚΛΑΜΠ Awards 2026"></iframe>
// Το iframe μαθαίνει το ύψος του με postMessage {vkAwardsHeight: px}: δες README.
import { CATEGORIES, SPONSOR, PAGE_URL } from './config.js';
import * as V from './votes.js';
import { start, scan } from './shapes.js';
import { waveLogo } from './logo.js';
import { glassTitle } from './title-fx.js';
import { wheel, head, fit, inner } from './app-poster.js';

const app = document.getElementById('app'), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const demo = new URLSearchParams(location.search).has('demo');
const href = k => demo ? `demo/?k=${k}` : `${PAGE_URL}?k=${k}`; // στο demo ανοίγει τη σελίδα δοκιμής
const S = demo && localStorage.getItem('vk_awards_26_sponsor') === '1' ? { name: 'ΛΟΓΟΤΥΠΟ ΧΟΡΗΓΟΥ' } : SPONSOR;
const byName = (a, b) => a.title.localeCompare(b.title, 'en', { sensitivity: 'base', numeric: true });
await V.load();
app.innerHTML = `<div class="box">
  <i class="blob" data-shape="wave3" data-tone="violet" data-rot="-14" style="width:110px;left:-30px;top:12px"></i>
  <i class="blob" data-shape="star" data-tone="pink" data-layer="front" style="width:46px;left:38%;top:16px"></i>
  <i class="blob" data-shape="coil" data-tone="blue" style="width:70px;left:30%;bottom:6px"></i>
  <div class="mark"><canvas class="vk-logo" role="img" aria-label="ΒΙΝΤΕΟ ΚΛΑΜΠ"></canvas><canvas class="aw-logo" role="img" aria-label="Awards 2026"></canvas>
  ${S ? `<p class="by">by ${S.logo ? `<img src="${esc(S.logo)}" alt="${esc(S.name)}">` : `<span class="ph-logo">${esc(S.name)}</span>`}</p>` : ''}</div>
  <div class="pick2">${CATEGORIES.map(k => {
    const mine = V.myVote(k.slug), st = V.status(k.slug);
    const label = st === 'locked' ? 'Σύντομα' : st === 'closed' ? 'Νικητές' : mine !== null ? 'Δες πώς πάει' : 'Ψήφισε';
    return `<a class="cat tone-${k.tone}" href="${href(k.slug)}" target="_top">
      <span class="go">${label}</span>${head(k)}${inner(k)}
      ${wheel(k)}</a>`;
  }).join('')}</div></div>`;
start(document.getElementById('back'), document.getElementById('front')); scan();
waveLogo(app.querySelector('.vk-logo')); glassTitle(app.querySelector('.aw-logo')); fit(app.querySelector('.pick2'));
// στέλνει το ύψος στη σελίδα που το φιλοξενεί
const tell = () => parent !== window && parent.postMessage({ vkAwardsHeight: Math.ceil(document.getElementById('root').getBoundingClientRect().height) }, '*');
new ResizeObserver(tell).observe(document.getElementById('root')); tell();
