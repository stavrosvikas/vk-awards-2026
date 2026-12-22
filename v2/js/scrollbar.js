// Δική μας μπάρα κύλισης. Η μπάρα του browser πιάνει όλο το ύψος, δίπλα και από το header του site, και στα κινητά αγνοεί τα χρώματα.
// Αυτή ξεκινάει κάτω από το header (--site-top), τελειώνει πάνω από ό,τι είναι κολλημένο κάτω, και έχει το ίδιο χρώμα παντού.
// Η κύλιση μένει του browser: εδώ μόνο δείχνουμε πού βρισκόμαστε, και με το ποντίκι τραβιέται ή πατιέται.
export function scrollbar(root) {
  const bar = document.createElement('div'), th = document.createElement('i'), de = document.documentElement;
  bar.className = 'sbar'; bar.setAttribute('aria-hidden', 'true'); bar.append(th); root.append(bar); de.classList.add('own-sb');
  let track = 0, size = 0, max = 0, queued = false, last = '';
  const draw = () => {
    queued = false; track = bar.clientHeight; max = de.scrollHeight - innerHeight;
    size = Math.max(36, track * innerHeight / de.scrollHeight);
    const y = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) * (track - size) : 0, key = `${max > 1},${size.toFixed(1)},${y.toFixed(1)}`;
    if (key === last) return; last = key;
    bar.hidden = max <= 1; th.style.height = size + 'px'; th.style.transform = `translateY(${y}px)`;
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
  const ro = new ResizeObserver(ask); ro.observe(document.body); ro.observe(bar); // η μπάρα αλλάζει ύψος όταν μικραίνει το header
  const go = y => scrollTo({ top: y / (track - size) * max, behavior: 'instant' });
  bar.addEventListener('pointerdown', e => {
    if (e.button || track <= size) return; e.preventDefault(); bar.setPointerCapture(e.pointerId);
    const top = bar.getBoundingClientRect().top, t = th.getBoundingClientRect(), grab = e.clientY >= t.top && e.clientY <= t.bottom ? e.clientY - t.top : size / 2;
    const move = ev => go(ev.clientY - top - grab); move(e);
    const end = () => { bar.removeEventListener('pointermove', move); bar.removeEventListener('pointerup', end); bar.removeEventListener('pointercancel', end); };
    bar.addEventListener('pointermove', move); bar.addEventListener('pointerup', end); bar.addEventListener('pointercancel', end);
  });
  draw();
}
