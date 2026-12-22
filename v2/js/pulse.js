// Ο παλμός: ρεύμα που περνάει μία φορά μέσα από τα σχήματα, από αριστερά προς τα δεξιά της οθόνης, σαν καρδιογράφημα.
// Κάθε πέρασμα είναι λίγοι χτύποι με ρυθμό (τα-ρα-ρα-τά), μετά ησυχία. Ούτε ο ρυθμός ούτε η παύση είναι ίδια κάθε φορά.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const CROSS = .95;         // δευτερόλεπτα για να διασχίσει ένας χτύπος ένα σχήμα
export const PAUSE = [2.2, 5.2];   // ησυχία ανάμεσα στα περάσματα, από-έως δευτερόλεπτα
const SWEEP = 1.5;                 // πόσο αργότερα φτάνει στη δεξιά άκρη της οθόνης
// [πότε, πόσο δυνατά]
const RHYTHM = [
  [[0, .55], [.15, .4], [.29, .5], [.6, 1]],   // τα-ρα-ρα-τά
  [[0, .5], [.17, .95]],                       // τα-τά
  [[0, .45], [.14, .6], [.52, 1]],             // τα-ρα--τά
  [[0, 1]],                                    // τά
];
let run = null, next = 1.4, last = -1;
const begin = (t, i) => { last = i; run = { t, beats: RHYTHM[i] }; next = t + CROSS * 1.6 + SWEEP + .6 + PAUSE[0] + Math.random() * (PAUSE[1] - PAUSE[0]); };
// ένα πέρασμα τώρα (π.χ. τη στιγμή της ψήφου)
export function fire() { if (!still) begin(performance.now() / 1000, 0); }
const F = new Float32Array(4), H = new Float32Array(4);
// fx: πού βρίσκεται το σχήμα στην οθόνη, 0 αριστερά έως 1 δεξιά. F: πού είναι κάθε χτύπος μέσα στο σχήμα (0 είσοδος, 1 έξοδος), H: πόσο δυνατός
export function beats(t, fx) {
  if (!still && t >= next) { let i; do i = Math.random() < .5 ? 0 : 1 + Math.floor(Math.random() * 3); while (i === last && i); begin(t, i); }
  let on = false; H.fill(0); F.fill(-9);
  if (run) run.beats.forEach(([at, amp], i) => { const p = (t - run.t - at - Math.min(1, Math.max(0, fx)) * SWEEP) / CROSS * 1.32 - .25; if (p > -.25 && p < 1.5) { F[i] = p; H[i] = amp; on = true; } });
  return { F, H, on };
}
// GLSL: απότομο μέτωπο και ουρά που σβήνει πίσω του
export const BAND = `uniform vec4 F,H;
float b1(float x,float k){return x<0.?exp(-x*x*k*k*2.2):exp(-x*k*1.05);}
float band(float w,float k){return clamp(b1(F.x-w,k)*H.x+b1(F.y-w,k)*H.y+b1(F.z-w,k)*H.z+b1(F.w-w,k)*H.w,0.,1.);}`;
