// ΒΙΝΤΕΟ ΚΛΑΜΠ Awards 2026: εξώφυλλο με τις δύο κατηγορίες, και σελίδα ψηφοφορίας ανά κατηγορία (?k=slug)
import { CATEGORIES, SPONSOR, PAGE_URL } from './config.js';
import * as V from './votes.js';
import { start, scan, burst } from './shapes.js';
import { fire } from './pulse.js';
import { strokes } from './strokes.js';
import { siteBars } from './site-bars.js';
import { scrollbar } from './scrollbar.js';
import { waveLogo } from './logo.js';
import { glassTitle } from './title-fx.js';

const sponsor = () => window.VK_SPONSOR !== undefined ? window.VK_SPONSOR : SPONSOR; // το demo το αλλάζει από τον πίνακα
const root = document.getElementById('root'), app = document.getElementById('app');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9α-ω ]/g, ' ').replace(/\s+/g, ' ').trim();
// κεφαλαία χωρίς τόνους, όπως γράφονται τα ελληνικά κεφαλαία
const caps = s => s.normalize('NFD').replace(/[\u0301\u0308]/g, '').normalize('NFC').toUpperCase();
// χρώμα της μπάρας κύλισης: της κατηγορίας μέσα, gradient στην αρχική. Ο Chrome δεν ξαναβάφει μόνος του
// τη μπάρα όταν αλλάζει το χρώμα, οπότε την κρύβουμε και την ξαναδείχνουμε για ένα frame
const setSb = c => { const h = document.documentElement; c ? h.style.setProperty('--sb', c) : h.style.removeProperty('--sb'); };
const fmt = n => n.toLocaleString('el-GR');
const ICON = {
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  next: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"/></svg>',
  find: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>',
};
import { poster, wheel, head, fit, inner } from './app-poster.js';
export { poster };

// ---------- εξώφυλλο ----------
function home() {
  document.title = 'ΒΙΝΤΕΟ ΚΛΑΜΠ Awards 2026';
  const S = sponsor(), by = S ? `<p class="by"><span>Powered by</span>${S.logo ? `<img ${S.size ? `width="${S.size[0]}" height="${S.size[1]}"` : ''} src="${esc(S.logo)}" alt="${esc(S.name)}">` : `<span class="ph-logo">${esc(S.name)}</span>`}</p>` : '';
  app.innerHTML = `
  <section class="cover ${S ? '' : 'no-by'}">
    <div class="mark">
      <i class="blob c-wave" data-shape="wave3" data-tone="violet" data-rot="-18"></i>
      <i class="blob c-bolt" data-shape="bolt" data-tone="blue" data-rot="-6"></i>
      ${S ? '<i class="blob c-flame" data-shape="flame" data-tone="pink" data-rot="4"></i>' : '<i class="blob c-star" data-shape="star" data-tone="pink" data-rot="-10" data-face></i>'}
      <i class="blob c-coil" data-shape="coil" data-tone="violet" data-rot="-30"></i>
      <h1 style="margin:0;width:100%;display:grid;justify-items:center"><canvas class="vk-logo" role="img" aria-label="ΒΙΝΤΕΟ ΚΛΑΜΠ"></canvas><canvas class="aw-logo" role="img" aria-label="Awards 2026"></canvas></h1>
      ${by}
    </div>
  </section>
  <section class="cats wrap">${CATEGORIES.map(k => {
    const mine = V.myVote(k.slug), st = V.status(k.slug);
    const label = st === 'locked' ? 'Σύντομα' : st === 'closed' ? 'Αποτελέσματα' : mine !== null ? 'Δες πώς πάει' : 'Ψήφισε';
    return `<a class="cat tone-${k.tone}" href="?k=${k.slug}">
      <span class="go">${label}</span>${head(k)}${inner(k)}
      ${wheel(k)}
    </a>`;
  }).join('')}</section>`;
  waveLogo(app.querySelector('.vk-logo')); glassTitle(app.querySelector('.aw-logo'));
  fit(app.querySelector('.cats')); scan(); strokes(app.querySelector('.cats'), [...app.querySelectorAll('.cat')], '::after');
}

// ---------- σελίδα κατηγορίας ----------
let barTick;
async function category(k) {
  document.title = `${k.title} · ΒΙΝΤΕΟ ΚΛΑΜΠ Awards 2026`;
  root.className = 'tone-' + k.tone; setSb(k.tone === 'pink' ? '#F34AA2' : '#2f6bff');
  const n = k.nominees.length, st = V.status(k.slug), mine = V.myVote(k.slug);
  const show = st === 'closed' || mine !== null, S = sponsor();
  const { list, voted } = await V.ranking(k);
  app.innerHTML = `
  <header class="bar"><div class="wrap">${S ? `<p class="by-s"><span>Powered by</span>${S.logo ? `<img ${S.size ? `width="${S.size[0]}" height="${S.size[1]}"` : ''} src="${esc(S.logo)}" alt="${esc(S.name)}">` : `<b>${esc(S.name)}</b>`}</p>` : ''}<div class="frame"><div class="in">
    <a class="back" href="./" aria-label="Πίσω στα Awards">${ICON.back}</a>
    ${(k.tone === 'pink'
      ? [['star','pink',-16,'fs-a'],['pill','magenta',24,'fs-c']]
      : [['reel','blue',18,'fs-a'],['coil','violet',-26,'fs-c']]
    ).map(([sh, t, r, c]) => `<i class="blob ${c}" data-shape="${sh}" data-tone="${t}" data-rot="${r}" data-layer="front" data-mask=".in"></i>`).join('')}
    <a class="lock" href="./" aria-label="Awards 2026, αρχική"><canvas class="aw-logo" aria-hidden="true"></canvas></a>
    <button class="sbtn" type="button" aria-label="Αναζήτηση" aria-expanded="false">${ICON.find}</button>
    <label class="find">${ICON.find}<input type="search" placeholder="Ψάξε ${k.slug === 'seira' ? 'σειρά' : 'ταινία'}" autocomplete="off" enterkeyhint="search" aria-label="Αναζήτηση"><button class="x" type="button" aria-label="Κλείσιμο αναζήτησης">×</button></label>
  </div><h1 class="band hn">${esc(caps(k.title))}</h1>
  </div></div></header>
  <div class="wrap">
    <div class="info"><span><b>${n}</b> υποψήφιες. Διάλεξε μία.</span>${show || voted ? `<span class="ord"><i></i>${show ? 'Κατάταξη με ψήφους' : 'Σειρά με βάση τις ψήφους μέχρι τώρα'}</span>` : ''}</div>
    <div class="msgbox"></div>
    <div class="minebox" hidden></div>
    <ol class="list ${show ? 'res' : ''}" aria-label="Υποψήφιες">${list.map(x => `
      <li class="row" data-id="${x.id}" data-q="${esc(norm(x.title + ' ' + (x.meta || '')))}"><button type="button" aria-pressed="false">
        <span class="fill"></span><span class="rk"></span>${poster(x, k)}
        <span class="t"><strong class="hn">${esc(x.title)}</strong><span>${esc(x.meta || '')}</span><em class="you">Η ψήφος σου</em></span>
        <span class="pick" aria-hidden="true"></span><span class="pc"></span>
      </button></li>`).join('')}</ol>
    <p class="empty" hidden>Δεν βρέθηκε. Δοκίμασε άλλη λέξη.</p>
  </div>
  <div class="vote"><div class="in"><span class="lbl">Η ψήφος σου: <b></b></span><button type="button">Ψήφισε</button></div></div>`;
  scan(); glassTitle(app.querySelector('.bar .aw-logo')); strokes(app.querySelector('.bar .frame'), [app.querySelector('.bar .frame')], null, app.querySelector('.bar .band'));
  const bar = app.querySelector('.bar'), ol = app.querySelector('.list'), vote = app.querySelector('.vote'), input = bar.querySelector('input'), find = bar.querySelector('.find');
  // η μπάρα μικραίνει όσο κατεβαίνεις
  cancelAnimationFrame(barTick); let lastK = -1;
  const shrink = () => { const kk = Math.min(1, Math.max(0, scrollY / 140)); if (kk !== lastK) { bar.style.setProperty('--k', kk.toFixed(3)); bar.classList.toggle('tight', kk > .55); lastK = kk; } barTick = requestAnimationFrame(shrink); };
  shrink();
  // αναζήτηση
  input.addEventListener('input', () => {
    const q = norm(input.value); find.classList.toggle('has', !!q); let any = 0;
    for (const li of ol.children) { const ok = !q || li.dataset.q.includes(q); li.hidden = !ok; any += ok; }
    app.querySelector('.empty').hidden = !!any;
  });
  const sbtn = bar.querySelector('.sbtn'), openFind = on => { bar.classList.toggle('searching', on); sbtn.setAttribute('aria-expanded', on); if (on) input.focus(); else if (input.value) { input.value = ''; input.dispatchEvent(new Event('input')); } };
  sbtn.onclick = () => openFind(!bar.classList.contains('searching'));
  find.querySelector('.x').onclick = () => openFind(false);
  input.addEventListener('keydown', e => { if (e.key === 'Escape') openFind(false); });
  input.addEventListener('keydown', e => { if (e.key === 'Enter') input.blur(); });

  const msg = html => app.querySelector('.msgbox').innerHTML = html ? `<div class="msg">${html}</div>` : '';
  const other = CATEGORIES.find(c => c !== k);
  // μετά την ψήφο: share για να ψηφίσουν κι άλλοι, και πρόσκληση για την άλλη κατηγορία αν δεν έχεις ψηφίσει εκεί
  const after = () => {
    app.querySelector('.afterbar')?.remove();
    const url = `${PAGE_URL}?k=${k.slug}`, open = V.status(other.slug) === 'open' && V.myVote(other.slug) === null, bar = document.createElement('div');
    bar.className = 'afterbar';
    bar.innerHTML = `<div class="in">${open ? `<a class="next" href="?k=${other.slug}"><span class="hn">${esc(caps(`Ψήφισε και για ${other.title}`))}</span>${ICON.next}</a>` : ''}
      <button type="button" class="share" aria-label="Κοινοποίησε την ψηφοφορία">${ICON.share}<span>Κοινοποίησε</span></button></div>`;
    app.append(bar);
    bar.querySelector('.share').onclick = async e => {
      const b = e.currentTarget, t = `${k.title} · ΒΙΝΤΕΟ ΚΛΑΜΠ Awards 2026`;
      if (navigator.share) { try { await navigator.share({ title: t, url }); } catch { } return; }
      try { await navigator.clipboard.writeText(url); b.querySelector('span').textContent = 'Αντιγράφηκε'; setTimeout(() => b.querySelector('span').textContent = 'Κοινοποίησε', 2200); } catch { prompt('Αντίγραψε το link', url); }
    };
  };
  if (show) { reveal(k, ol, await V.counts(k.slug, n), mine, false); if (st === 'closed') msg(`<h3 class="hn">Η ψηφοφορία έκλεισε</h3><p>Αυτά είναι τα τελικά αποτελέσματα.</p>`); after(); return; }
  if (st === 'locked') { msg(`<h3 class="hn">Η ψηφοφορία ανοίγει σύντομα</h3><p>Δες τις υποψήφιες και έλα να ψηφίσεις.</p>`); ol.querySelectorAll('button').forEach(b => b.disabled = true); return; }

  let sel = null;
  ol.addEventListener('click', e => {
    const li = e.target.closest('.row'); if (!li || ol.classList.contains('res')) return;
    const id = +li.dataset.id;
    for (const r of ol.children) { const on = r === li && sel !== id; r.classList.toggle('sel', on); r.firstElementChild.setAttribute('aria-pressed', on); }
    sel = sel === id ? null : id;
    vote.classList.toggle('on', sel !== null);
    if (sel !== null) vote.querySelector('b').textContent = k.nominees[sel].title;
  });
  vote.querySelector('button').onclick = async e => {
    if (sel === null) return; const b = e.currentTarget; b.disabled = true;
    try {
      const c = await V.cast(k.slug, sel, n), r = b.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top, k.tone, 44, sponsor() ? 'flame' : 'star'); fire();
      vote.classList.remove('on'); input.value = ''; input.dispatchEvent(new Event('input'));
      reveal(k, ol, c, sel, true);
      msg(''); after();
      scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      b.disabled = false;
      if (err.closed) { msg(`<h3 class="hn">Η ψηφοφορία έκλεισε</h3><p>Η ψήφος δεν μετρήθηκε.</p>`); setTimeout(() => location.reload(), 2500); }
      else msg(`<h3 class="hn">Κάτι δεν πήγε καλά</h3><p>Η ψήφος δεν μετρήθηκε. Δοκίμασε ξανά.</p>`);
    }
  };
}
// αποκάλυψη: ταξινόμηση με τις ψήφους, ποσοστά και μπάρες
function reveal(k, ol, counts, mine, animate) {
  const pc = V.percents(counts), rows = [...ol.children], before = new Map(rows.map(r => [r, r.getBoundingClientRect().top]));
  rows.sort((a, b) => counts[b.dataset.id] - counts[a.dataset.id]).forEach((r, i) => {
    const id = +r.dataset.id; r.classList.remove('sel'); r.classList.toggle('mine', id === mine); r.hidden = false;
    r.querySelector('.rk').textContent = i + 1; r.querySelector('.pc').textContent = pc[id] + '%';
    r.firstElementChild.setAttribute('aria-label', `${i + 1}. ${k.nominees[id].title}, ${pc[id]}%, ${fmt(counts[id])} ψήφοι`);
    ol.append(r);
  });
  ol.classList.add('res');
  const info = ol.parentElement.querySelector('.info'); if (info) info.innerHTML = `<span><b>${rows.length}</b> υποψήφιες</span><span class="ord"><i></i>Κατάταξη με ψήφους</span>`;
  const box = ol.parentElement.querySelector('.minebox'), lead = ol.firstElementChild;
  if (box) { box.hidden = mine === null || mine === undefined || +lead.dataset.id === mine; box.innerHTML = '';
    if (!box.hidden) { const c = ol.querySelector(`.row[data-id="${mine}"]`).cloneNode(true); c.classList.remove('anim'); c.style.transform = ''; c.style.setProperty('--p', 0);
      const ul = document.createElement('ol'); ul.className = 'list res'; ul.append(c); box.append(Object.assign(document.createElement('span'), { className: 'lbl', textContent: 'Η ψήφος σου' }), ul);
      requestAnimationFrame(() => c.style.setProperty('--p', pc[mine] / Math.max(...pc, 1) * 100)); } }
  const top = Math.max(...pc, 1);
  if (!animate) { rows.forEach(r => r.style.setProperty('--p', pc[r.dataset.id] / top * 100)); return; }
  // FLIP: κάθε γραμμή γλιστράει στη νέα της θέση
  for (const r of rows) { const d = before.get(r) - r.getBoundingClientRect().top; if (d) { r.style.transform = `translateY(${d}px)`; r.classList.remove('anim'); } }
  requestAnimationFrame(() => requestAnimationFrame(() => rows.forEach((r, i) => { r.classList.add('anim'); r.style.transform = ''; setTimeout(() => r.style.setProperty('--p', pc[r.dataset.id] / top * 100), 250 + Math.min(i, 12) * 40); })));
}

async function route() {
  await V.load();
  const slug = new URLSearchParams(location.search).get('k'), k = CATEGORIES.find(c => c.slug === slug);
  root.className = ''; setSb(null); scrollTo(0, 0);
  if (k) await category(k); else home();
}
start(document.getElementById('back'), document.getElementById('front')); siteBars(root); scrollbar(root);
addEventListener('awards:refresh', route);
route();
