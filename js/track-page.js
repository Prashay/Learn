/* Track pages (backend.html): fills each linked course with how much you've read,
   marks the learning path, picks the course you're on for Continue, and filters the cards.
   Reading progress comes from learn_activity_v1, written by js/redesign-ui.js on every page. */
(function () {
  var root = document.getElementById("tk");
  if (!root) return;

  /* card style, picked in the home page's ⋯ menu: "" (icon cover), "a", "b" or "c" use the course photos */
  var STYLE_KEY = "learn_cardstyle_v1";
  function applyStyle() {
    var s = "";
    try { s = localStorage.getItem(STYLE_KEY) || ""; } catch (e) {}
    if (!/^[abc]$/.test(s)) s = "";
    if (s) {
      root.setAttribute("data-cards", s);
      root.querySelectorAll(".tk-cc[data-img]").forEach(function (c) {
        var cv = c.querySelector(".tk-cv");
        if (cv && !cv.querySelector(".tk-photo")) {
          var img = document.createElement("img");
          img.className = "tk-photo"; img.alt = ""; img.loading = "lazy"; img.src = c.getAttribute("data-img");
          cv.insertBefore(img, cv.firstChild);
        }
      });
    } else root.removeAttribute("data-cards");
  }
  applyStyle();
  window.addEventListener("storage", function (e) { if (e.key === STYLE_KEY) applyStyle(); });

  function load() {
    try { var a = JSON.parse(localStorage.getItem("learn_activity_v1")); return a && typeof a === "object" ? a : {}; } catch (e) { return {}; }
  }

  function render() {
    var a = load(), read = {}, recent = a.recent || [];
    Object.keys(a.read || {}).forEach(function (k) { read[k] = a.read[k]; });
    // pages visited before read % was recorded
    recent.forEach(function (r) { if (r.url && read[r.url] == null && r.h > 0) read[r.url] = Math.min(100, Math.round(r.y / r.h * 100)); });

    var cards = Array.prototype.slice.call(root.querySelectorAll(".tk-cc"));
    if (!cards.length) return; // topic pages have no course cards (js/topic-page.js fills their hero)
    var stops = root.querySelectorAll(".tk-stop");
    var info = cards.map(function (card) {
      var pages = card.getAttribute("data-pages").split(/\s+/).filter(Boolean), sum = 0, last = null;
      pages.forEach(function (p) { sum += read[p] || 0; });
      recent.forEach(function (r) { if (pages.indexOf(r.url) >= 0 && (!last || r.ts > last.ts)) last = r; });
      return { card: card, pct: pages.length ? Math.round(sum / pages.length) : 0, last: last,
               name: card.querySelector(".tk-h").textContent };
    });

    // the course you're on: the one you opened most recently, unless it's finished
    var on = null;
    info.forEach(function (x) { if (x.last && x.pct < 90 && (!on || x.last.ts > on.last.ts)) on = x; });
    var next = on || info.filter(function (x) { return x.pct < 90; })[0] || info[0];

    var total = 0;
    info.forEach(function (x, i) {
      total += x.pct;
      var done = x.pct >= 90, cur = x === next;
      x.card.classList.toggle("is-done", done);
      x.card.classList.toggle("is-now", cur);
      x.card.querySelector(".tk-pr b").style.width = x.pct + "%";
      x.card.querySelector(".tk-pr > span").textContent = done ? "Done" : x.pct ? x.pct + "% read" : "Not started";
      x.card.querySelector(".tk-go-l").textContent = cur && x.pct ? "Continue →" : done ? "Review →" : "Open →";
      if (cur && x.last && x.pct) x.card.href = x.last.url + "#resume";
      var s = stops[i];
      if (s) {
        s.classList.toggle("done", done); s.classList.toggle("now", cur);
        s.querySelector("i").textContent = done ? "✓" : String(i + 1);
        s.querySelector("small").textContent = done ? "done" : x.pct ? x.pct + "%" : "—";
        s.setAttribute("aria-label", "Step " + (i + 1) + ": " + x.name + ", " + (done ? "done" : x.pct ? x.pct + "% read" : "not started") + (cur ? ", you're here" : ""));
        if (cur) s.setAttribute("aria-current", "step"); else s.removeAttribute("aria-current");
      }
    });

    // the path line fills up to the stop you're on
    var idx = info.indexOf(next), fill = root.querySelector(".tk-fill");
    if (fill) fill.style.setProperty("--f", info.length > 1 ? (idx / (info.length - 1)) : 0);

    if (root.classList.contains("tk-topic")) return; // topic pages: only the linked course cards; js/topic-page.js fills the hero
    var avg = info.length ? Math.round(total / info.length) : 0;
    root.querySelector("#tk-pct").textContent = avg + "%";
    root.querySelector("#tk-on").textContent = next.name;
    root.querySelector("#tk-on-l").textContent = on ? "you're on" : "start with";
    var cont = root.querySelector("#tk-cont");
    if (on && on.last) {
      cont.href = on.last.url + "#resume";
      cont.innerHTML = "Continue <small></small> →";
      var q = on.last.title.split(" · ")[1];
      cont.querySelector("small").textContent = on.name + (q ? " · " + q : "");
    } else {
      cont.href = next.card.getAttribute("href");
      cont.innerHTML = "Start <small></small> →";
      cont.querySelector("small").textContent = next.name;
    }
  }

  // filter the course cards (and quick-prep questions) by name, description or topic
  var input = document.getElementById("tk-filter");
  if (input) input.addEventListener("input", function () {
    var q = input.value.trim().toLowerCase(), n = 0, nq = 0, cards = root.querySelectorAll(".tk-cc");
    var cnt = document.getElementById("tk-cnt"), unit = cnt.getAttribute("data-unit") || "courses";
    cards.forEach(function (c) {
      var hit = !q || c.textContent.toLowerCase().indexOf(q) >= 0;
      c.hidden = !hit; if (hit) n++;
    });
    root.querySelectorAll(".tk-qi").forEach(function (c) {
      var hit = !q || c.textContent.toLowerCase().indexOf(q) >= 0;
      c.hidden = !hit; if (hit) nq++;
    });
    cnt.textContent = q ? n + " of " + cards.length + " " + unit : cards.length + " " + unit;
    document.getElementById("tk-none").hidden = n + nq > 0;
  });

  /* quick prep: tap a question to open its answer; Knew it / Revise is saved.
     "Knew it" goes into the dashboard's known list (learn_prep_v1), so flashcards skip it too. */
  (function quickPrep() {
    var items = root.querySelectorAll(".tk-qi");
    if (!items.length) return;
    var page = decodeURIComponent(location.pathname.split("/").pop() || "");
    var PREP = "learn_prep_v1", REV = "learn_quickprep_v1";
    function get(k) { try { var v = JSON.parse(localStorage.getItem(k)); return v && typeof v === "object" ? v : {}; } catch (e) { return {}; } }
    function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    function keyOf(item) { return page + "|" + item.querySelector(".t-practice-item-title").textContent.replace(/\s+/g, " ").trim(); }
    function state(item) {
      var k = keyOf(item), prep = get(PREP);
      return prep.known && prep.known[k] ? "g" : get(REV)[k] === "r" ? "r" : "";
    }
    function paint() {
      var n = 0, nr = 0;
      items.forEach(function (item) {
        var s = state(item);
        if (s === "g") n++;
        if (s === "r") nr++;
        item.classList.toggle("is-known", s === "g");
        item.classList.toggle("is-rev", s === "r");
        item.querySelectorAll(".tk-kn [data-k]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-k") === s)); });
      });
      var kt = document.getElementById("tk-known"), kb = document.getElementById("tk-known-bar");
      if (kt) kt.textContent = n + " of " + items.length + " known";
      if (kb) kb.style.width = (n / items.length * 100) + "%";
      // meters that count a group of questions: data-meter holds the selector
      root.querySelectorAll("[data-meter]").forEach(function (m) {
        var group = root.querySelectorAll(m.getAttribute("data-meter")), k = 0;
        group.forEach(function (q) { if (q.classList.contains("is-known")) k++; });
        m.querySelector(".tk-meter-t").textContent = k + " of " + group.length + " known";
        m.querySelector(".tk-meter-b").style.width = (group.length ? k / group.length * 100 : 0) + "%";
      });
      root.dispatchEvent(new CustomEvent("tk:marks", { detail: { known: n, revise: nr, total: items.length } }));
    }
    function set(item, v) {
      var k = keyOf(item), prep = get(PREP), rev = get(REV), cur = state(item);
      if (cur === v) v = ""; // tapping the same mark again clears it
      prep.known = prep.known || {};
      if (v === "g") prep.known[k] = Date.now(); else delete prep.known[k];
      if (v === "r") rev[k] = "r"; else delete rev[k];
      put(PREP, prep); put(REV, rev); paint();
    }
    items.forEach(function (item) {
      var body = item.querySelector(".t-sol-body"), btn = item.querySelector(".t-sol-toggle-btn");
      var kn = document.createElement("div");
      kn.className = "tk-kn"; kn.setAttribute("role", "group"); kn.setAttribute("aria-label", "How well do you know this?");
      kn.innerHTML = '<button type="button" class="g" data-k="g" aria-pressed="false">✓ Knew it</button><button type="button" class="r" data-k="r" aria-pressed="false">↻ Revise</button>';
      body.appendChild(kn);
      kn.addEventListener("click", function (e) { var b = e.target.closest("[data-k]"); if (b) set(item, b.getAttribute("data-k")); });
      // the whole question row opens the answer, not just the button
      item.querySelector(".t-practice-item-head").addEventListener("click", function (e) {
        if (!e.target.closest("button") && btn && !root.classList.contains("is-read")) btn.click();
      });
    });
    paint();
    window.addEventListener("storage", function (e) { if (e.key === PREP || e.key === REV) paint(); });
  })();

  // a path stop lifts its course card
  root.querySelectorAll(".tk-stop").forEach(function (s) {
    var card = document.getElementById("tk-c" + s.getAttribute("data-i"));
    function hl(on) { if (card) card.classList.toggle("is-hl", on); }
    s.addEventListener("mouseenter", function () { hl(true); });
    s.addEventListener("mouseleave", function () { hl(false); });
    s.addEventListener("focus", function () { hl(true); });
    s.addEventListener("blur", function () { hl(false); });
  });

  render();
  window.addEventListener("pageshow", render);
  window.addEventListener("storage", function (e) { if (e.key === "learn_activity_v1") render(); });
})();
