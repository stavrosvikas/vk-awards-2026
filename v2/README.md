# Version 2: με χορηγό το Φυσικό Αέριο

Ίδια ψηφοφορία, ίδιο API και ίδιο cookie με την πρώτη έκδοση (δες το [README](../README.md) του repo). Αλλάζουν η εμφάνιση, ο χορηγός και η συνεργασία με τη μπάρα του site.

- **Demo:** [v2/demo/](https://stavrosvikas.github.io/vk-awards-2026/v2/demo/). Μέσα στο μενού DEMO: κατάσταση, ψεύτικες ψήφοι, χορηγός, μπάρα του site.
- **Widget σε απομίμηση της αρχικής:** [v2/demo/home.html](https://stavrosvikas.github.io/vk-awards-2026/v2/demo/home.html).

## Ανέβασμα
Ανεβαίνει **όλο το repo**, όχι μόνο το `v2/`: παίρνει εικόνες και fonts από τους φακέλους `img/` και `fonts/` που είναι ένα επίπεδο πάνω. Το `PAGE_URL` στο `v2/js/config.js` δείχνει στο `https://vinteoklamp.gr/awards-2026/v2/`. Αν μπει αλλού, αλλάζει εκεί.

## Widget
Μπαίνει μέσα στο `main.vk-after-cover`, **πριν από το `div.vk-view-toggle`** (τα εικονίδια grid και list). Τα εικονίδια αλλάζουν τα posts, άρα μένουν κολλημένα πάνω από αυτά, και το widget πάει πάνω από τα εικονίδια.

Ίδιος κώδικας με την πρώτη έκδοση, με άλλη διεύθυνση και αρχικό ύψος 472px:
```html
<iframe src="/awards-2026/v2/widget.html" title="ΒΙΝΤΕΟ ΚΛΑΜΠ Awards 2026" scrolling="no"
        style="width:100%;border:0;display:block;height:472px;margin-bottom:40px"></iframe>
<script>
addEventListener('message', e => { if (e.data && e.data.vkAwardsHeight) document.querySelector('iframe[title^="ΒΙΝΤΕΟ ΚΛΑΜΠ Awards"]').style.height = e.data.vkAwardsHeight + 'px'; });
</script>
```

## Μπάρα του site
Η μπάρα της κατηγορίας κολλάει μόνη της κάτω από τη μπάρα του site και την ακολουθεί όταν μικραίνει (130 σε 64px, κάτω από 1024px πλάτος 80 σε 56px). Το κάνει το `js/site-bars.js`, που βρίσκει ό,τι είναι fixed ή sticky πάνω ή κάτω. Αν κάποιο τέτοιο στοιχείο δεν πρέπει να μετράει, παίρνει το attribute `data-awards-ignore`.

Η μπάρα κύλισης είναι δική μας (`js/scrollbar.js`): ξεκινάει κάτω από τη μπάρα του site και έχει το ίδιο χρώμα σε υπολογιστή και κινητό.

## Ρυθμίσεις
- Χορηγός: `SPONSOR` στο `js/config.js` (`null` για κανέναν).
- Ένταση του ρεύματος στα περιγράμματα: `POWER` (0 έως 10) και `SMALL` (πόσο από αυτό μένει στο κινητό) στο `js/strokes.js`.
- Ρυθμός και παύσεις του παλμού: `js/pulse.js`.
- Όποιος έχει ζητήσει λιγότερη κίνηση στη συσκευή του δεν βλέπει τον παλμό.
