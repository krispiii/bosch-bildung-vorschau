/* Bosch Bildung – Anfrageformular
   - ?kurs=sachkunde wählt das Interesse vor, ?start=2027-01-11 merkt sich den Wunschstart
   - Prüft die Pflichtfelder und zeigt Fehler direkt am Feld
   - Nach dem Absenden: Dankesnachricht statt Formular
   HINWEIS: Im Livebetrieb sendet das WordPress-Formular-Plugin die Daten (E-Mail an das Team).
   Hier wird das Absenden nur simuliert. */
(function () {
  "use strict";

  var COURSES = {
    "sachkunde": "Sachkunde § 34a GewO", "umschulung": "Umschulung Servicekraft für Schutz und Sicherheit", "erste-hilfe": "Erste Hilfe", "brandschutz": "Brandschutzhelfer",
    "aktiv-s": "Aktiv S – Deutsch für den Beruf", "coaching": "Einzelcoaching",
    "waffensachkunde": "Waffensachkunde", "unsicher": ""
  };

  document.querySelectorAll("form[data-anfrage]").forEach(function (form) {
    var root = form.parentElement;
    var success = root.querySelector("[data-anfrage-success]");
    var el = form.elements;
    var params = new URLSearchParams(location.search);

    // Vorauswahl aus der URL
    var pageKurs = document.querySelector("[data-page-kurs]");
    var kurs = params.get("kurs") || (pageKurs && pageKurs.getAttribute("data-page-kurs"));
    if (kurs && kurs in COURSES) el.interesse.value = kurs;
    var start = params.get("start");
    if (start && /^\d{4}-\d{2}-\d{2}$/.test(start)) {
      var de = start.split("-").reverse().join(".");
      el.wunschstart.value = de;
      var hint = form.querySelector("[data-wunschstart-hint]");
      hint.textContent = "Ihr Wunschstart: " + de;
      hint.hidden = false;
    }

    // WhatsApp und E-Mail mit dem gewählten Kurs vorausfüllen
    function updateLinks() {
      var k = COURSES[el.interesse.value];
      var text = "Hallo Bosch Bildung, ich habe eine Frage" + (k ? " zu " + k : "") + ".";
      document.querySelectorAll("[data-wa]").forEach(function (a) { a.href = "https://wa.me/493061128919?text=" + encodeURIComponent(text); });
      document.querySelectorAll("[data-mail]").forEach(function (a) { a.href = "mailto:olafbosch@boschbildung.de?subject=" + encodeURIComponent("Anfrage" + (k ? ": " + k : "")); });
    }
    updateLinks();
    el.interesse.addEventListener("change", updateLinks);

    function setError(name, on) {
      var field = form.querySelector('[data-field="' + name + '"]');
      field.classList.toggle("has-error", on);
      el[name].setAttribute("aria-invalid", on ? "true" : "false");
    }

    // Nur Felder prüfen, die es im jeweiligen Formular gibt (Startseite: Name + E-Mail, Unterseiten: Vor-/Nachname)
    var all = {
      name: function () { return el.name.value.trim().length >= 2; },
      vorname: function () { return el.vorname.value.trim().length >= 2; },
      nachname: function () { return el.nachname.value.trim().length >= 2; },
      telefon: function () { return el.telefon.value.replace(/[^\d]/g, "").length >= 6; },
      email: function () { var v = el.email.value.trim(); return v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); },
      interesse: function () { return el.interesse.value !== ""; },
      zustimmung: function () { return el.zustimmung.checked; }
    };
    var checks = {};
    Object.keys(all).forEach(function (k) { if (el[k] && form.querySelector('[data-field="' + k + '"]')) checks[k] = all[k]; });

    // Fehler verschwinden, sobald korrigiert
    Object.keys(checks).forEach(function (name) {
      el[name].addEventListener(name === "zustimmung" || name === "interesse" ? "change" : "input", function () {
        if (checks[name]()) setError(name, false);
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var first = null;
      Object.keys(checks).forEach(function (name) {
        var ok = checks[name]();
        setError(name, !ok);
        if (!ok && !first) first = name;
      });
      if (first) {
        el[first].focus();
        el[first].scrollIntoView({ block: "center" });
        return;
      }

      // Hier im Livebetrieb: Daten senden, z. B. fetch(form.action, { method: "POST", body: new FormData(form) })
      form.hidden = true;
      success.hidden = false;
      var title = success.querySelector("[data-success-title]");
      var who = (el.vorname || el.name).value.trim().split(/\s+/)[0];
      title.textContent = "Vielen Dank, " + who + "!";
      success.scrollIntoView({ block: "start" });
      title.focus({ preventScroll: true });
    });
  });
})();
