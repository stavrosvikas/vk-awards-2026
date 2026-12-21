# ΒΙΝΤΕΟ ΚΛΑΜΠ Awards 2026

Ψηφοφορία για ταινία και σειρά της χρονιάς στο vinteoklamp.gr. Ίδια λογική και ίδιο API με τα Luben Awards, με ένα αίτημα παραπάνω (`order`).

- **Demo:** `demo/` (ψεύτικα νούμερα, πίνακας «Δοκιμή» πάνω αριστερά). `demo/home.html`: το widget μέσα σε απομίμηση της αρχικής.
- **Σελίδα ψηφοφορίας:** `index.html`. Κάθε κατηγορία: `?k=tainia`, `?k=seira`.
- **Widget αρχικής:** `widget.html`.
- Περιεχόμενο, χορηγός, URL σελίδας: `js/config.js`.

Στατικά αρχεία, χωρίς build, όλες οι διαδρομές σχετικές.

## Widget στην αρχική
**Τι κάνει:** κουτί με πλαίσιο στο gradient του brand (για το κατάμαυρο φόντο του site), το ΒΙΝΤΕΟ ΚΛΑΜΠ που κυματίζει, το AWARDS 2026 με το γυαλί, και δύο κάρτες («Ταινία της χρονιάς», «Σειρά της χρονιάς») με ρόδα από αφίσες. Η ετικέτα κάθε κάρτας αλλάζει μόνη της: «Ψήφισε», «Δες πώς πάει» (αφού ψηφίσει ο επισκέπτης), «Σύντομα» (κλειδωμένη), «Νικητές» (έκλεισε). Πατώντας μια κάρτα ανοίγει η σελίδα της κατηγορίας (`PAGE_URL?k=tainia` / `?k=seira`).

**Πώς το βλέπεις:** [demo/home.html](https://stavrosvikas.github.io/vk-awards-2026/demo/home.html), απομίμηση της αρχικής με κατάμαυρο φόντο.

**Βήματα:**
1. Ανέβασε όλο τον φάκελο στο `https://vinteoklamp.gr/awards-2026/` (ή άλλαξε το `PAGE_URL` στο `js/config.js`).
2. Βάλε τον κώδικα από κάτω στην αρχική.
3. Χορηγός: `SPONSOR` στο `js/config.js` (`{ name, logo }`), τότε κάτω από το AWARDS 2026 βγαίνει «by [λογότυπο]». Με `null` δεν βγαίνει τίποτα.
4. Credit του TMDB για τα εξώφυλλα: εκκρεμεί, μπαίνει από εσένα.

Μπαίνει μέσα στο `main.vk-after-cover`, πριν από το `section.vk-grid`, στο ίδιο πλάτος (1140px):
```html
<iframe src="/awards-2026/widget.html" title="ΒΙΝΤΕΟ ΚΛΑΜΠ Awards 2026" scrolling="no"
        style="width:100%;border:0;display:block;height:420px;margin-bottom:40px"></iframe>
<script>
addEventListener('message', e => { if (e.data && e.data.vkAwardsHeight) document.querySelector('iframe[title^="ΒΙΝΤΕΟ ΚΛΑΜΠ Awards"]').style.height = e.data.vkAwardsHeight + 'px'; });
</script>
```
Το widget στέλνει το ύψος του, οπότε στο κινητό (όπου οι κάρτες μπαίνουν η μία κάτω από την άλλη) το iframe μεγαλώνει μόνο του. Τα κουμπιά ανοίγουν το `PAGE_URL` του `config.js` σε όλο το παράθυρο.

## API
Ίδιο με τα Luben Awards (`GET api/state`, `GET api/results?k=`, `POST api/vote`), συν:

### `GET api/order?k=tainia`
Για όποιον ξαναμπαίνει χωρίς να έχει ψηφίσει: η σειρά των υποψηφίων με βάση τις ψήφους, **χωρίς νούμερα**, για να μη φαίνονται οι ψήφοι ούτε στο network. Cache λίγων δευτερολέπτων.
```json
{ "order": [11, 4, 31, 0, 7] }
```
Τα νούμερα είναι τα `id` του `config.js` (θέση στη λίστα, από το 0). **Η σειρά της λίστας δεν αλλάζει αφού ανοίξει η ψηφοφορία.**

Η πρώτη επίσκεψη (αλφαβητικά) κρατιέται στο `localStorage` του επισκέπτη. Η ψήφος κρατιέται σε cookie `vk_awards_26_<slug>`.
