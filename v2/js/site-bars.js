// Οι μπάρες του vinteoklamp.gr: όποιο στοιχείο έξω από το #root είναι κολλημένο πάνω ή κάτω στην οθόνη, η σελίδα του κάνει χώρο.
// Μετράει πού βρίσκεται η κάθε μπάρα την ώρα του scroll, οπότε δουλεύει και όταν κρύβεται κατεβαίνοντας και ξαναπέφτει ανεβαίνοντας.
// Γράφει --site-top και --site-bottom στο #root. Αν χρειαστεί να αγνοηθεί κάτι: data-awards-ignore στο στοιχείο.
export function siteBars(root) {
  let list = [], until = 0, last = '';
  const find = () => { list = [...document.querySelectorAll('body *')].filter(e => { if (root.contains(e) || e.contains(root) || e.closest('[data-awards-ignore]')) return false; const p = getComputedStyle(e).position; return p === 'fixed' || p === 'sticky'; }); };
  const measure = () => {
    let top = 0, bottom = 0; const H = innerHeight, W = document.documentElement.clientWidth;
    for (const e of list) {
      const r = e.getBoundingClientRect(); if (r.width < W * .6 || !r.height || r.height > H * .35) continue; // μόνο μπάρες, όχι παράθυρα και menu
      const s = getComputedStyle(e); if (s.visibility === 'hidden' || +s.opacity < .05) continue;
      if (r.top <= 1 && r.bottom > 0) top = Math.max(top, r.bottom); else if (r.bottom >= H - 1 && r.top < H) bottom = Math.max(bottom, H - r.top);
    }
    const v = `${Math.round(top)},${Math.round(bottom)}`; if (v === last) return; last = v;
    root.style.setProperty('--site-top', `calc(${Math.round(top)}px + var(--demo-top,0px))`); root.style.setProperty('--site-bottom', Math.round(bottom) + 'px');
  };
  const tick = () => { measure(); if (performance.now() < until) requestAnimationFrame(tick); else until = 0; };
  const wake = () => { const run = !until; until = performance.now() + 700; if (run) tick(); }; // συνεχίζει λίγο μετά το scroll, όσο κρατάει το animation της μπάρας
  addEventListener('scroll', wake, { passive: true }); addEventListener('resize', () => { find(); wake(); });
  find(); wake(); setInterval(() => { find(); wake(); }, 2000);
}
