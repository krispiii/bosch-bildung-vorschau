/* Bosch Bildung – gemeinsame Skripte für alle Seiten
   1. Mobiles Menü
   2. Erreichbarkeit (Mo–Fr 8:00–13:00, Zeitzone Berlin)
   3. Karussell-Buttons
   4. Mobile Aktionsleiste: nur beim Hochscrollen sichtbar
   5. Dezente Scroll-Animationen (Einblenden, rote Ecken, Zähler)
   Die Seiten funktionieren auch ohne JavaScript; das Skript ergänzt nur. */

(function () {
  "use strict";

  /* 1. Mobiles Menü ------------------------------------------------------- */
  var toggle = document.querySelector("[data-menu-toggle]");
  var menu = document.getElementById("mobile-menu");
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");
    });
    // Sprunglinks im Menü (z. B. #anfrage) schließen das Menü wieder
    menu.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function () {
        menu.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Menü öffnen");
      });
    });
  }

  /* 2. Erreichbarkeit --------------------------------------------------------- */
  var OPEN_HOUR = 8, CLOSE_HOUR = 13;
  var DAYS = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];

  function berlinNow() {
    var parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Berlin", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false
    }).formatToParts(new Date());
    var map = {};
    parts.forEach(function (p) { map[p.type] = p.value; });
    var dayIndex = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(map.weekday);
    return { day: dayIndex, minutes: parseInt(map.hour, 10) * 60 + parseInt(map.minute, 10) };
  }

  function officeStatus() {
    var now = berlinNow();
    var weekday = now.day >= 1 && now.day <= 5;
    var open = weekday && now.minutes >= OPEN_HOUR * 60 && now.minutes < CLOSE_HOUR * 60;
    if (open) return { open: true, text: "Jetzt erreichbar" };
    if (weekday && now.minutes < OPEN_HOUR * 60) return { open: false, text: "Wieder erreichbar heute 8:00" };
    var next = now.day;
    do { next = (next + 1) % 7; } while (next === 0 || next === 6);
    var label = next === (now.day + 1) % 7 ? "morgen" : DAYS[next];
    return { open: false, text: "Wieder erreichbar " + label + " 8:00" };
  }

  var status = officeStatus();
  document.querySelectorAll("[data-status]").forEach(function (el) {
    el.classList.toggle("is-open", status.open);
    var t = el.querySelector("[data-status-text]");
    if (t) t.textContent = status.text;
  });

  // Außerhalb der Bürozeiten: Telefon-Aktion der mobilen Leiste führt zur Rückruf-Buchung
  if (!status.open) {
    document.querySelectorAll("[data-call-action]").forEach(function (el) {
      el.setAttribute("href", "kontakt.html");
      var label = el.querySelector("[data-call-label]");
      if (label) label.textContent = "Rückruf";
      el.setAttribute("aria-label", "Rückruf anfragen – " + status.text);
    });
  }

  /* 4. Mobile Aktionsleiste ---------------------------------------------------
     Unten fixiert. Runterscrollen blendet sie aus, Hochscrollen blendet sie ein.
     Ganz oben auf der Seite bleibt sie weg. */
  var bar = document.querySelector(".mobile-bar");
  if (bar) {
    var lastY = window.scrollY, ticking = false, MIN = 8, TOP = 80;
    bar.classList.add("is-auto");
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var y = window.scrollY, d = y - lastY;
        if (y < TOP) bar.classList.remove("is-visible");
        else if (Math.abs(d) < MIN) return;
        else bar.classList.toggle("is-visible", d < 0);
        lastY = y;
      });
    }, { passive: true });
  }

  /* 5. Scroll-Animationen -----------------------------------------------------
     Bausteine gleiten beim Scrollen sanft herein, Geschwister nacheinander.
     Was beim Laden schon sichtbar ist, bleibt einfach stehen (kein Flackern).
     Bei „Bewegung reduzieren“ passiert nichts. Selbst-Check und Selbsttest haben eigene Animationen. */
  var REVEAL = [
    ".head", ".trust-tile", ".course-main", ".course-card", ".rows > li", ".price__text", ".price__photo",
    ".steps > .photo", ".steps__list > li", ".team figure", ".reasons > li", ".faq > details",
    ".facts > div", ".tiles .tile", ".exam__parts > *", ".retry", ".share__box", ".voucher > div",
    ".route > li", ".channel", ".place__facts > div", ".map", ".timeline > li", ".mission__list > li", ".member", ".crew > li", ".ways > li"
  ].join(",");
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!calm && "IntersectionObserver" in window) {
    var targets = Array.prototype.slice.call(document.querySelectorAll(REVEAL));
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("rv-in");
        io.unobserve(e.target);
        countUp(e.target);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
    targets.forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return; // schon im Bild
      var sibs = Array.prototype.filter.call(el.parentNode.children, function (c) { return targets.indexOf(c) > -1; });
      el.style.setProperty("--rv-i", Math.min(sibs.indexOf(el), 5));
      el.classList.add("rv");
      io.observe(el);
    });
    // Sicherheitsnetz: bei sehr schnellem Scrollen Übersprungenes sofort zeigen
    var pending = false;
    window.addEventListener("scroll", function () {
      if (pending) return;
      pending = true;
      requestAnimationFrame(function () {
        pending = false;
        document.querySelectorAll(".rv:not(.rv-in)").forEach(function (el) {
          if (el.getBoundingClientRect().bottom < 0) { el.classList.add("rv-in"); io.unobserve(el); countUp(el); }
        });
      });
    }, { passive: true });
  }

  // Zähler: große Zahlen mit data-count zählen beim Einblenden hoch (z. B. „2“ / „6“ Aufgaben)
  function countUp(root) {
    root.querySelectorAll("[data-count]").forEach(function (el) {
      var end = parseInt(el.getAttribute("data-count"), 10), t0 = null, dur = 700;
      function step(t) {
        if (!t0) t0 = t;
        var p = Math.min((t - t0) / dur, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      }
      el.textContent = "0";
      requestAnimationFrame(step);
    });
  }

  /* 6. Karte: Google Maps erst nach Klick laden (DSGVO), Zustimmung wird gemerkt */
  document.querySelectorAll("[data-map]").forEach(function (map) {
    function load() {
      if (map.classList.contains("is-live")) return;
      var f = document.createElement("iframe");
      f.src = map.getAttribute("data-src");
      f.title = "Google Maps: Glasower Str. 44, 12051 Berlin";
      f.loading = "lazy";
      f.referrerPolicy = "no-referrer-when-downgrade";
      f.allowFullscreen = true;
      map.insertBefore(f, map.firstChild);
      map.classList.add("is-live");
    }
    var btn = map.querySelector("[data-map-load]");
    if (btn) btn.addEventListener("click", function () {
      try { localStorage.setItem("bb-maps", "1"); } catch (e) {}
      load();
    });
    try { if (localStorage.getItem("bb-maps") === "1") load(); } catch (e) {}
  });

  /* 3. Karussell ---------------------------------------------------------------- */
  document.querySelectorAll("[data-carousel]").forEach(function (root) {
    var track = root.querySelector(".carousel__track");
    root.querySelectorAll("[data-dir]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var item = track.firstElementChild;
        var step = item ? item.getBoundingClientRect().width + 16 : 300;
        track.scrollBy({ left: step * Number(btn.getAttribute("data-dir")), behavior: "smooth" });
      });
    });
  });
})();
