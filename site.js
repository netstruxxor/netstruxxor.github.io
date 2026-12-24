(function () {
  "use strict";
  var doc = document;
  function all(sel, root) { return Array.prototype.slice.call((root || doc).querySelectorAll(sel)); }
  doc.documentElement.classList.add("js");

  var year = doc.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  // Menu on small screens
  var menu = doc.querySelector(".menu"), nav = doc.getElementById("nav");
  if (menu) menu.addEventListener("click", function () {
    menu.setAttribute("aria-expanded", String(nav.classList.toggle("open")));
  });

  // Home page: choose FokselAD or FokselOPS
  var hero = doc.querySelector(".hero");
  all("[data-pick]").forEach(function (button) {
    button.addEventListener("click", function () {
      var app = button.dataset.pick;
      hero.dataset.app = app;
      all("[data-pick]").forEach(function (b) { b.setAttribute("aria-pressed", String(b === button)); });
      all("[data-show]").forEach(function (pane) { pane.hidden = pane.dataset.show !== app; });
    });
  });

  // Search and filter on the tutorials, scripts and screenshots pages
  var query = doc.getElementById("q"), app = "all";
  var items = all(".guides li, .gallery figure");
  function apply() {
    var words = query ? query.value.toLowerCase().split(/\s+/).filter(Boolean) : [], shown = 0;
    items.forEach(function (item) {
      var text = item.textContent.toLowerCase() + " " + (item.closest(".group") ? item.closest(".group").querySelector("h2").textContent.toLowerCase() : "");
      var ok = (app === "all" || (item.dataset.apps || "").split(" ").indexOf(app) >= 0) && words.every(function (w) { return text.indexOf(w) >= 0; });
      item.hidden = !ok;
      if (ok) shown++;
    });
    all(".guides .group").forEach(function (g) { g.hidden = !g.querySelector("li:not([hidden])"); });
    var none = doc.querySelector(".none");
    if (none) none.hidden = shown > 0;
  }
  if (query) query.addEventListener("input", apply);
  all("[data-filter]").forEach(function (button) {
    button.addEventListener("click", function () {
      app = button.dataset.filter;
      all("[data-filter]").forEach(function (b) { b.setAttribute("aria-pressed", String(b === button)); });
      apply();
    });
  });

  all("[data-print]").forEach(function (b) { b.addEventListener("click", function () { window.print(); }); });

  // Enlarge a screenshot. Without this script the link simply opens the picture.
  if (typeof HTMLDialogElement !== "function" || !doc.querySelector("[data-zoom]")) return;
  var box = doc.createElement("dialog");
  box.className = "zoom";
  box.setAttribute("aria-label", "Screenshot");
  box.innerHTML = '<button type="button" class="shut">Close</button><img alt=""><div class="bar"><button type="button" class="prev">Previous</button><p aria-live="polite"><b></b><span></span></p><button type="button" class="next">Next</button></div>';
  doc.body.appendChild(box);
  var picture = box.querySelector("img"), set = [], at = 0;
  function show(n) {
    at = (n + set.length) % set.length;
    var link = set[at], caption = link.dataset.caption || "";
    picture.src = link.href;
    picture.alt = link.querySelector("img").alt;
    box.querySelector("b").textContent = link.dataset.title || "";
    box.querySelector("span").textContent = caption;
  }
  all("[data-zoom]").forEach(function (link) {
    link.addEventListener("click", function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      set = all("[data-zoom]").filter(function (l) { return !l.closest("[hidden]"); });
      show(set.indexOf(link));
      box.querySelector(".prev").hidden = box.querySelector(".next").hidden = set.length < 2;
      box.showModal();
      box.querySelector(".shut").focus();
    });
  });
  box.querySelector(".prev").addEventListener("click", function () { show(at - 1); });
  box.querySelector(".next").addEventListener("click", function () { show(at + 1); });
  box.querySelector(".shut").addEventListener("click", function () { box.close(); });
  box.addEventListener("click", function (e) { if (e.target === box) box.close(); });
  box.addEventListener("keydown", function (e) {
    if (set.length < 2) return;
    if (e.key === "ArrowLeft") show(at - 1);
    if (e.key === "ArrowRight") show(at + 1);
  });
  box.addEventListener("close", function () { if (set[at]) set[at].focus(); });
})();
