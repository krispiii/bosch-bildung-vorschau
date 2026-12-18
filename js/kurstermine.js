/* Bosch Bildung – Kurstermine (eine Quelle für alle Seiten)
   NUR HIER Termine pflegen. Format JJJJ-MM-TT, aufsteigend.
   Vergangene Termine blendet das Skript automatisch aus; ist keiner mehr übrig,
   steht dort „Termin auf Anfrage“.

   Platzhalter im HTML:
     data-termin="sachkunde"         → nächster Termin, z. B. 27.01.2027
     data-termin-ohne="auf Anfrage"  → eigener Text, wenn kein Termin feststeht (optional)
     data-termin-danach="sachkunde"  → „danach 24.02.2027“ (sonst ausgeblendet)
     data-termine="sachkunde"        → die nächsten zwei Termine; mit data-trenner=" und " als Text,
                                       sonst untereinander (je Termin eine Zeile)
     data-termine-label="sachkunde"  → „Nächste Starttermine“ bzw. „Nächster Start“ (bei nur einem Termin)
     data-termin-satz="sachkunde"    → ganzer Satz für FAQ-Antworten
     data-termin-nur-mit="sachkunde" → Element wird ausgeblendet, wenn kein Termin feststeht */
(function () {
  "use strict";

  var KURSTERMINE = {
    "sachkunde":   ["2027-01-27", "2027-02-24"],
    "erste-hilfe": [],   /* offen: Termin von Herrn Bosch */
    "aktiv-s":     []    /* offen: Kurs und Termin bestätigen */
  };

  var OHNE = "Termin auf Anfrage";

  function heute() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function de(iso) { return iso.split("-").reverse().join("."); }

  var h = heute();
  function kommende(kurs) {
    return (KURSTERMINE[kurs] || []).filter(function (t) { return t >= h; }).sort();
  }

  document.querySelectorAll("[data-termin]").forEach(function (el) {
    var t = kommende(el.getAttribute("data-termin"));
    el.textContent = t.length ? de(t[0]) : (el.getAttribute("data-termin-ohne") || OHNE);
    el.classList.toggle("is-offen", !t.length);
  });
  document.querySelectorAll("[data-termin-danach]").forEach(function (el) {
    var t = kommende(el.getAttribute("data-termin-danach"));
    el.textContent = t.length > 1 ? "danach " + de(t[1]) : "";
    el.hidden = t.length < 2;
  });
  document.querySelectorAll("[data-termine]").forEach(function (el) {
    var t = kommende(el.getAttribute("data-termine")).slice(0, 2);
    var trenner = el.getAttribute("data-trenner");
    el.classList.toggle("is-offen", !t.length);
    if (!t.length) { el.textContent = el.getAttribute("data-termin-ohne") || OHNE; return; }
    if (trenner !== null) { el.textContent = t.map(de).join(trenner); return; }
    el.textContent = "";
    t.forEach(function (d) {
      var z = document.createElement("span");
      z.className = "termin-zeile";
      z.textContent = de(d);
      el.appendChild(z);
    });
  });
  document.querySelectorAll("[data-termine-label]").forEach(function (el) {
    el.textContent = kommende(el.getAttribute("data-termine-label")).length > 1 ? "Nächste Starttermine" : "Nächster Start";
  });
  document.querySelectorAll("[data-termin-satz]").forEach(function (el) {
    var t = kommende(el.getAttribute("data-termin-satz"));
    el.textContent = t.length
      ? (t.length > 1
          ? "Die nächsten Kurse starten am " + de(t[0]) + " und am " + de(t[1]) + "."
          : "Der nächste Kurs startet am " + de(t[0]) + ".")
      : "Den nächsten Starttermin nennen wir Ihnen gern am Telefon.";
  });
  document.querySelectorAll("[data-termin-nur-mit]").forEach(function (el) {
    el.hidden = !kommende(el.getAttribute("data-termin-nur-mit")).length;
  });
})();
