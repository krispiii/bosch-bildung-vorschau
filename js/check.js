/* Selbst-Check (Voraussetzungen / Unterlagen): zählt angehakte Punkte, zeigt Ergebnis
   Animation:
   - Beim Scrollen gleiten die Karten nacheinander herein (Wort, dann Kästchen)
   - Danach pulsiert das erste Kästchen kurz als Einladung zum Antippen
   - Angehakt: roter Streifen links, Wort rückt ein, Kästchen „poppt“, Ergebnis zählt sichtbar mit
   Bei „Bewegung reduzieren“ (Systemeinstellung) gibt es keine Animation. */
(function () {
  var boxes = document.querySelectorAll('[data-check]');
  var result = document.querySelector('[data-check-result]');
  if (!boxes.length || !result) return;
  var msg = result.querySelector('[data-check-msg]');
  var sub = result.querySelector('[data-check-sub]');
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var touched = false;

  function bump() {
    if (calm) return;
    msg.classList.remove('is-bump');
    void msg.offsetWidth; // Animation neu starten
    msg.classList.add('is-bump');
  }

  function update(animate) {
    var n = 0;
    boxes.forEach(function (b) { if (b.checked) n++; });
    if (n === boxes.length) {
      result.dataset.state = 'ok';
      msg.textContent = result.dataset.okMsg || 'Passt! Sie können starten';
      sub.textContent = result.dataset.okSub || 'Sie erfüllen alles. Fragen Sie jetzt den nächsten Kurstermin an.';
    } else {
      delete result.dataset.state;
      msg.textContent = n + ' von ' + boxes.length + ' erfüllt';
      sub.textContent = 'Auch wenn noch nicht alles passt: Wir finden im Gespräch einen Weg.';
    }
    if (animate) bump();
  }

  boxes.forEach(function (b) {
    b.addEventListener('change', function () {
      touched = true;
      document.querySelectorAll('.check__item.is-hint').forEach(function (i) { i.classList.remove('is-hint'); });
      update(true);
    });
  });
  update(false);

  // Scroll-Animation
  var check = result.closest('.check');
  var items = check ? check.querySelectorAll('.check__item') : [];
  if (calm || !check || !items.length || !('IntersectionObserver' in window)) return;

  check.classList.add('is-anim');
  items.forEach(function (item, i) { item.style.setProperty('--i', i); });

  var shown = 0;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
      shown++;
      // Alle Karten da und noch nichts angetippt: erstes Kästchen lädt zum Antippen ein
      if (shown === items.length) {
        setTimeout(function () { if (!touched) items[0].classList.add('is-hint'); }, 900);
      }
    });
  }, { threshold: 0.35, rootMargin: '0px 0px -8% 0px' });
  items.forEach(function (item) { io.observe(item); });
})();
