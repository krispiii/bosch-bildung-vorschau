/* Selbsttest Sachkunde (Figma „Selbsttest v2“)
   - eine Frage pro Bildschirm, Antworten als Radio-Liste (auch per Taste A, B, C = 1., 2., 3. Antwort)
   - Rückmeldung als Haftnotiz: Desktop links in der schwarzen Spalte, mobil anstelle der Frage
   - Fortschritt als 5 Quadrate mit ✓ / ×, am Ende Auswertung mit Liste
   Ohne JavaScript bleibt die Sektion ausgeblendet (siehe [data-quiz] ohne .js-quiz). */
(function () {
  "use strict";

  var MSG = {
    all: ["Alle fünf richtig.", "Stark! Sie haben schon ein gutes Gespür. Im Kurs machen wir Sie prüfungssicher."],
    good: ["{n} von fünf. Das sitzt schon.", "Gute Basis! Den Rest lernen Sie bei uns, mit Übungsfragen bis zur Prüfung."],
    low: ["{n} von fünf. Genau dafür ist der Kurs da.", "Kein Problem: Wir bereiten Sie Schritt für Schritt vor, bis die Prüfung sitzt."]
  };
  var WORDS = ["Null", "Eins", "Zwei", "Drei", "Vier", "Fünf"];
  var mobile = window.matchMedia("(max-width: 959px)");

  function esc(s) { var d = document.createElement("div"); d.innerHTML = s; return d.textContent; }

  document.querySelectorAll("[data-quiz]").forEach(function (quiz) {
    var qs = Array.prototype.slice.call(quiz.querySelectorAll("[data-q]"));
    var track = Array.prototype.slice.call(quiz.querySelectorAll("[data-quiz-track] li"));
    var next = quiz.querySelector("[data-quiz-next]");
    var nav = quiz.querySelector("[data-quiz-nav]");
    var hint = quiz.querySelector("[data-quiz-hint]");
    var intro = quiz.querySelector("[data-quiz-intro]");
    var noteHome = quiz.querySelector("[data-note-home]");
    var asideResult = quiz.querySelector("[data-quiz-aside-result]");
    var result = quiz.querySelector("[data-quiz-result]");
    var current = 0, answers = [], note = null;

    quiz.classList.add("js-quiz");

    function placeNote() {
      if (!note) return;
      var slot = mobile.matches ? qs[current].querySelector("[data-note-slot]") : noteHome;
      if (note.parentNode !== slot) slot.appendChild(note);
    }
    mobile.addEventListener ? mobile.addEventListener("change", placeNote) : mobile.addListener(placeNote);

    function clearNote() { if (note) { note.remove(); note = null; } }

    function makeNote(ok, q) {
        var el = document.createElement("div");
      el.className = "note " + (ok ? "note--right" : "note--wrong");
      el.innerHTML =
        (ok ? '<span class="note__plus" aria-hidden="true">+1</span>' : '<span class="note__tape" aria-hidden="true"></span>') +
        '<p class="display-s">' + (ok ? "Richtig!" : "Nicht ganz.") + "</p>" +
        (ok ? "" : '<p class="heading-s is-value">Richtig ist: ' + q.dataset.short + "</p>") +
        '<p class="label">Warum?</p>' +
        '<p class="body-m">' + q.querySelector("[data-fb]").innerHTML + "</p>";
      return el;
    }

    function paintTrack() {
      track.forEach(function (li, n) {
        li.className = "";
        li.removeAttribute("aria-current");
        if (answers[n] === true) { li.className = "is-right"; li.textContent = "✓"; li.setAttribute("aria-label", "Frage " + (n + 1) + ": richtig"); }
        else if (answers[n] === false) { li.className = "is-wrong"; li.textContent = "×"; li.setAttribute("aria-label", "Frage " + (n + 1) + ": falsch"); }
        else { li.textContent = n + 1; li.removeAttribute("aria-label"); if (n === current) { li.className = "is-current"; li.setAttribute("aria-current", "step"); } }
      });
    }

    function show(i) {
      current = i;
      clearNote();
      qs.forEach(function (q, n) { q.classList.toggle("is-active", n === i); });
      intro.hidden = false;
      next.disabled = true;
      next.textContent = i === qs.length - 1 ? "Ergebnis zeigen" : "Weiter";
      hint.textContent = "Tipp: Tasten A, B, C wählen die 1., 2., 3. Antwort";
      paintTrack();
    }

    function answer(q, btn) {
      if (q.classList.contains("is-answered")) return;
      var right = q.dataset.answer;
      var ok = btn.dataset.opt === right;
      answers[current] = ok;
      q.classList.add("is-answered");
      q.querySelectorAll(".quiz__opt").forEach(function (b) {
        b.disabled = true;
        var tag = b.querySelector("[data-tag]");
        if (b === btn) { b.classList.add("is-chosen", ok ? "is-right" : "is-wrong"); tag.textContent = ok ? "Ihre Antwort · richtig" : "Ihre Antwort"; b.setAttribute("aria-pressed", "true"); }
        else if (b.dataset.opt === right) { b.classList.add("is-solution"); tag.textContent = "Richtig wäre"; }
        else b.classList.add("is-dim");
      });
      intro.hidden = true;
      note = makeNote(ok, q);
      placeNote();
      paintTrack();
      next.disabled = false;
      hint.textContent = "Weiter mit Enter";
      next.focus({ preventScroll: true });
    }

    function finish() {
      var score = answers.filter(Boolean).length;
      var m = score === qs.length ? MSG.all : score >= 3 ? MSG.good : MSG.low;
      var title = m[0].replace("{n}", WORDS[score]);
      clearNote();
      qs.forEach(function (q) { q.classList.remove("is-active"); });
      nav.hidden = true;
      intro.hidden = true;
      current = -1;
      paintTrack();
      quiz.querySelector("[data-quiz-score]").textContent = score + "/" + qs.length;
      quiz.querySelector("[data-quiz-score-m]").textContent = score + "/" + qs.length;
      quiz.querySelector("[data-quiz-msg]").textContent = m[1];
      quiz.querySelector("[data-quiz-msg-m]").textContent = m[1];
      var t = quiz.querySelector("[data-quiz-title]");
      t.textContent = title;
      quiz.querySelector("[data-quiz-list]").innerHTML = qs.map(function (q, n) {
        var ok = answers[n];
        return '<li><span class="mark' + (ok ? "" : " is-wrong") + '" aria-label="' + (ok ? "richtig" : "falsch") + '">' + (ok ? "✓" : "×") + "</span>" +
          '<span class="heading-s">' + esc(q.dataset.title) + '</span><span class="label">' + esc(q.dataset.topic) + "</span></li>";
      }).join("");
      asideResult.hidden = false;
      result.hidden = false;
      t.focus({ preventScroll: true });
    }

    function reset() {
      answers = [];
      qs.forEach(function (q) {
        q.classList.remove("is-answered");
        q.querySelectorAll(".quiz__opt").forEach(function (b) {
          b.disabled = false; b.className = "quiz__opt"; b.removeAttribute("aria-pressed");
          b.querySelector("[data-tag]").textContent = "";
        });
      });
      asideResult.hidden = true;
      result.hidden = true;
      nav.hidden = false;
      show(0);
    }

    qs.forEach(function (q) {
      q.querySelectorAll(".quiz__opt").forEach(function (btn) {
        btn.addEventListener("click", function () { answer(q, btn); });
      });
    });

    next.addEventListener("click", function () {
      if (current < qs.length - 1) {
        show(current + 1);
        if (mobile.matches) quiz.scrollIntoView({ block: "start" });
        qs[current].querySelector(".quiz__opt").focus({ preventScroll: true });
      } else finish();
    });

    quiz.querySelector("[data-quiz-restart]").addEventListener("click", function () {
      reset();
      qs[0].querySelector(".quiz__opt").focus({ preventScroll: true });
    });

    // Tastatur: A/B/C wählt, Enter geht weiter – nur wenn der Test im Blick ist
    document.addEventListener("keydown", function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey || current < 0) return;
      if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      var r = quiz.getBoundingClientRect();
      if (r.bottom < 120 || r.top > window.innerHeight - 120) return;
      var k = e.key.toLowerCase();
      var q = qs[current];
      if ("abc".indexOf(k) > -1 && k.length === 1 && !q.classList.contains("is-answered")) {
        var b = q.querySelector('[data-opt="' + k + '"]');
        if (b) { e.preventDefault(); answer(q, b); }
      } else if (k === "enter" && !next.disabled && e.target !== next && !(e.target.closest && e.target.closest(".quiz__opt, a, button"))) {
        e.preventDefault(); next.click();
      }
    });

    reset();
  });
})();
