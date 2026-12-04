/* Fragen & Antworten: Themen-Filter (mobil), aktives Thema (Desktop), Deep-Links (#frage-id öffnet die Antwort) */
(function () {
  var groups = [].slice.call(document.querySelectorAll("[data-qa-group]"));
  var links = [].slice.call(document.querySelectorAll("[data-qa-link]"));
  var filter = document.querySelector("[data-qa-filter]");
  var mobile = window.matchMedia("(max-width: 959px)");
  if (!groups.length) return;

  // Mobil: Dropdown zeigt nur das gewählte Thema
  function applyFilter() {
    var v = mobile.matches && filter ? filter.value : "";
    groups.forEach(function (g) { g.hidden = !!v && g.id !== v; });
  }
  if (filter) filter.addEventListener("change", applyFilter);
  // Wechsel auf Desktop: alles wieder zeigen (dort gibt es die Themenliste)
  if (mobile.addEventListener) mobile.addEventListener("change", applyFilter);

  // Desktop: aktives Thema in der Themenliste markieren
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle("is-current", a.getAttribute("href") === "#" + e.target.id); });
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    groups.forEach(function (g) { io.observe(g); });
  }

  // Deep-Link auf eine Frage oder ein Thema: Filter zurücksetzen, damit das Ziel sichtbar ist
  function openHash() {
    var t = location.hash && document.getElementById(location.hash.slice(1));
    if (!t || !t.closest("[data-qa-group]")) return;
    if (filter && filter.value) { filter.value = ""; applyFilter(); }
    if (t.tagName === "DETAILS") t.open = true;
    t.scrollIntoView();
  }
  openHash();
  window.addEventListener("hashchange", openHash);
})();
