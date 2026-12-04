/* Leitfaden: Aufgaben abhaken (lokal gespeichert), erledigte Schritte markieren */
(function () {
  var KEY = "bb-leitfaden";
  var todos = [].slice.call(document.querySelectorAll("[data-todo]"));
  var steps = [].slice.call(document.querySelectorAll("[data-step]"));
  if (!todos.length) return;

  var saved = [];
  try { saved = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) {}
  todos.forEach(function (t) { t.checked = saved.indexOf(t.dataset.todo) !== -1; });

  function save() {
    var on = todos.filter(function (t) { return t.checked; }).map(function (t) { return t.dataset.todo; });
    try { localStorage.setItem(KEY, JSON.stringify(on)); } catch (e) {}
  }

  // Schritt gilt als erledigt, wenn alle seine Aufgaben abgehakt sind
  function update() {
    steps.forEach(function (s) {
      var all = [].every.call(s.querySelectorAll("[data-todo]"), function (t) { return t.checked; });
      s.classList.toggle("is-done", all);
    });
  }

  todos.forEach(function (t) { t.addEventListener("change", function () { save(); update(); }); });
  update();
})();
