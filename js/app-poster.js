const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// προσωρινό εξώφυλλο: χρώματα από το gradient του brand, διαφορετικός συνδυασμός για κάθε τίτλο
const PAIRS = [['#0544BD', '#7E2BC5'], ['#7E2BC5', '#F34AA2'], ['#BC38B1', '#0544BD'], ['#F34AA2', '#7E2BC5'], ['#0544BD', '#BC38B1'], ['#1a1a24', '#7E2BC5'], ['#F34AA2', '#BC38B1'], ['#0544BD', '#05122e']];
export function poster(n, k) {
  if (n.poster) return `<span class="poster"><img src="${esc(n.poster)}" alt="" loading="lazy" decoding="async"></span>`;
  const [a, b] = PAIRS[(n.id * 3 + (k.slug === 'seira' ? 1 : 0)) % PAIRS.length];
  return `<span class="poster ph" style="--c1:${a};--c2:${b};--a:${140 + (n.id * 37) % 80}deg"><b>${esc(n.title)}</b></span>`;
}
// ροδέλα: όλα τα εξώφυλλα σε μεγάλο κύκλο που γυρίζει αργά. Φαίνεται μόνο το πάνω τόξο,
// οπότε περνάνε λίγα κάθε φορά, μεγάλα, και το ένα πατάει λίγο πάνω στο άλλο σαν βεντάλια.
export function wheel(k) {
  const list = [...k.nominees].sort((a, b) => a.title.localeCompare(b.title, 'en', { sensitivity: 'base', numeric: true }));
  return `<div class="wheel-box" aria-hidden="true"><div class="wheel" style="--n:${list.length}">${list.map((n, i) => `<span class="slot" style="--wa:${(i * 360 / list.length).toFixed(2)}deg">${poster(n, k)}</span>`).join('')}</div></div>`;
}
// τίτλος κάρτας σε δύο γραμμές, όπως στα Luben Awards: «ΤΑΙΝΙΑ» βαριά, «ΤΗΣ ΧΡΟΝΙΑΣ» λεπτή, και οι δύο στο πλάτος της κάρτας
const caps = s => s.normalize('NFD').replace(/[\u0301\u0308]/g, '').normalize('NFC').toUpperCase();
export const head = k => { const [w, ...r] = caps(k.title).split(' '); return `<h2 class="head hn"><span class="l1" data-fit>${w}</span><span class="l2" data-fit>${r.join(' ')}</span></h2>`; };
// κάθε γραμμή με data-fit παίρνει μέγεθος ώστε να γεμίζει ακριβώς το πλάτος του γονιού της
// even: οι πρώτες λέξεις («ΤΑΙΝΙΑ», «ΣΕΙΡΑ») παίρνουν το ίδιο ύψος και γεμίζουν το πλάτος ανοίγοντας τον άξονα wdth, για να πατάνε στην ίδια ευθεία
export function fit(scope, even = false) {
  const one = e => { e.style.fontSize = '100px'; const w = e.parentElement.clientWidth, m = e.scrollWidth; if (m) e.style.fontSize = (100 * w / m).toFixed(2) + 'px'; return 100 * w / m; };
  const run = () => {
    const L = [...scope.querySelectorAll('.l1[data-fit]')];
    if (even) L.forEach(e => e.style.fontVariationSettings = '');
    scope.querySelectorAll('[data-fit]').forEach(one);
    if (!even || L.length < 2) return;
    const s = Math.min(...L.map(e => parseFloat(e.style.fontSize)));
    for (const e of L) {
      if (parseFloat(e.style.fontSize) - s < .5) continue;
      let a = 700, b = 1000;
      for (let i = 0; i < 9; i++) { const m = (a + b) / 2; e.style.fontVariationSettings = `'wght' 900,'wdth' ${m}`; e.style.fontSize = '100px'; e.scrollWidth * s / 100 > e.parentElement.clientWidth ? b = m : a = m; }
      e.style.fontVariationSettings = `'wght' 900,'wdth' ${a}`; e.style.fontSize = s + 'px';
    }
  };
  document.fonts.ready.then(run); new ResizeObserver(run).observe(scope);
}
// το μεγάλο shape μέσα στην κάρτα (φαίνεται γιατί η κάρτα είναι διάφανη)
export const inner = k => k.tone === 'pink'
  ? `<i class="blob" data-clip=".cat" data-shape="wave3" data-tone="magenta" data-rot="-16" style="width:78%;left:14%;top:16%"></i>`
  : `<i class="blob" data-clip=".cat" data-shape="reel" data-tone="violet" data-rot="12" style="width:70%;left:16%;top:12%"></i>`;
