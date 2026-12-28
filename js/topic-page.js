/* Topic pages (basicjava.html): the hero stats, Resume, the level tabs, the filter and the Read / Drill switch.
   Knew it / Revise marks and the meters come from js/track-page.js, which sends "tk:marks" when they change. */
(function () {
  var root = document.getElementById("tk");
  if (!root || !root.classList.contains("tk-topic")) return;
  var page = decodeURIComponent(location.pathname.split("/").pop() || "");
  var items = Array.prototype.slice.call(root.querySelectorAll(".tk-qi"));
  var MODE_KEY = "learn_qmode_v1";

  function activity() {
    try { var a = JSON.parse(localStorage.getItem("learn_activity_v1")); return a && typeof a === "object" ? a : {}; } catch (e) { return {}; }
  }
  function titleOf(q) { return q.querySelector(".t-practice-item-title").textContent.replace(/\s+/g, " ").trim(); }
  function num(q) { return items.indexOf(q) + 1; }

  /* ---------- Read / Drill ---------- */
  function setMode(m) {
    root.classList.toggle("is-read", m === "read");
    root.querySelectorAll("[data-mode]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-mode") === m)); });
  }
  var mode = "drill";
  try { mode = localStorage.getItem(MODE_KEY) === "read" ? "read" : "drill"; } catch (e) {}
  setMode(mode);
  root.querySelectorAll("[data-mode]").forEach(function (b) {
    b.addEventListener("click", function () {
      var m = b.getAttribute("data-mode");
      try { localStorage.setItem(MODE_KEY, m); } catch (e) {}
      setMode(m);
    });
  });

  /* ---------- Hide section (Advanced): one switch for every topic page ---------- */
  var FOLD_KEY = "learn_advhide_v1";
  var folds = Array.prototype.slice.call(root.querySelectorAll('.tk-part[data-part="adv"]'));
  function setFold(on, save) {
    folds.forEach(function (p) {
      p.classList.toggle("is-collapsed", on);
      var b = p.querySelector(".tk-fold-btn");
      if (b) {
        b.setAttribute("aria-expanded", String(!on));
        b.querySelector(".tk-fold-t").textContent = on ? "Show section" : "Hide section";
      }
    });
    if (save) { try { if (on) localStorage.setItem(FOLD_KEY, "1"); else localStorage.removeItem(FOLD_KEY); } catch (e) {} }
  }
  folds.forEach(function (p, i) {
    var n = p.querySelectorAll(".tk-qi").length;
    if (!p.id) p.id = "tq-adv-" + i;
    var acts = p.querySelector(".t-practice-actions");
    if (!acts) {
      acts = document.createElement("div");
      acts.className = "t-practice-actions";
      (p.querySelector(".t-practice-header") || p).appendChild(acts);
    }
    var b = document.createElement("button");
    b.type = "button";
    b.className = "tk-btn tk-fold-btn";
    b.setAttribute("aria-controls", p.id);
    b.innerHTML = '<span class="tk-fold-ic" aria-hidden="true">▾</span><span class="tk-fold-t">Hide section</span>';
    b.addEventListener("click", function () {
      var on = !p.classList.contains("is-collapsed");
      setFold(on, true);
      if (on) {
        var top = p.getBoundingClientRect().top;
        if (top < 0) window.scrollTo({ top: top + window.scrollY - 150 });
      }
    });
    acts.insertBefore(b, acts.firstChild);
    var note = document.createElement("p");
    note.className = "tk-fold-note";
    var noun = p.getAttribute("data-fold-noun") || "advanced question";
    note.innerHTML = "<span>" + n + " " + noun + (n === 1 ? "" : "s") + " hidden.</span>";
    var show = document.createElement("button");
    show.type = "button";
    show.textContent = "Show them";
    show.addEventListener("click", function () { setFold(false, true); });
    note.appendChild(show);
    var head = p.querySelector(".t-practice-header");
    if (head && head.parentNode === p) head.insertAdjacentElement("afterend", note); else p.insertBefore(note, p.firstChild);
  });
  var folded = false;
  try { folded = localStorage.getItem(FOLD_KEY) === "1"; } catch (e) {}
  setFold(folded, false);
  window.addEventListener("storage", function (e) { if (e.key === FOLD_KEY) setFold(e.newValue === "1", false); });

  /* ---------- tabs + filter ---------- */
  var tab = "all", input = document.getElementById("tq-filter");
  function apply() {
    var q = input ? input.value.trim().toLowerCase() : "", shown = 0;
    // a search or the Advanced tab still finds advanced questions while the section is hidden
    folds.forEach(function (p) { p.classList.toggle("is-forced", !!q || tab === "adv"); });
    items.forEach(function (it) {
      var inTab = tab === "all" || (tab === "rev" ? it.classList.contains("is-rev") : it.getAttribute("data-part") === tab);
      var hit = inTab && (!q || it.textContent.toLowerCase().indexOf(q) >= 0);
      it.hidden = !hit; if (hit) shown++;
    });
    root.querySelectorAll(".tk-part").forEach(function (p) { p.hidden = !p.querySelector(".tk-qi:not([hidden])"); });
    var none = document.getElementById("tk-none");
    none.hidden = shown > 0;
    none.textContent = tab === "rev" && !q ? "Nothing marked ↻ Revise yet." : "No questions match that.";
  }
  if (input) input.addEventListener("input", apply);
  root.querySelectorAll("[data-tab]").forEach(function (b) {
    b.addEventListener("click", function () {
      tab = b.getAttribute("data-tab");
      root.querySelectorAll("[data-tab]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      apply();
      var bar = document.getElementById("tq-bar");
      if (bar.getBoundingClientRect().top > 120 || window.scrollY > bar.offsetTop) {
        window.scrollTo({ top: root.querySelector(".tk-parts").getBoundingClientRect().top + window.scrollY - 140, behavior: "smooth" });
      }
    });
  });

  /* ---------- hero: known count and Revise tab ---------- */
  function counts() {
    var k = 0, r = 0;
    items.forEach(function (it) { if (it.classList.contains("is-known")) k++; if (it.classList.contains("is-rev")) r++; });
    document.getElementById("tq-known-n").textContent = k + " / " + items.length;
    document.getElementById("tq-rev-n").textContent = r;
    if (tab === "rev") apply();
  }
  root.addEventListener("tk:marks", counts);
  counts();

  /* ---------- % read and Resume ---------- */
  function goTo(it) {
    if (!it) return;
    if (tab !== "all" && it.hidden) { root.querySelector('[data-tab="all"]').click(); }
    var fp = it.closest(".tk-part.is-collapsed");
    if (fp && !fp.classList.contains("is-forced")) fp.classList.add("is-forced");
    var body = it.querySelector(".t-sol-body"), btn = it.querySelector(".t-sol-toggle-btn");
    if (!root.classList.contains("is-read") && body && !body.classList.contains("open") && btn) btn.click();
    window.scrollTo({ top: it.getBoundingClientRect().top + window.scrollY - 150, behavior: "smooth" });
  }
  function hero() {
    var a = activity(), read = (a.read || {})[page] || 0;
    document.getElementById("tk-pct").textContent = read + "%";
    var saved = (a.recent || []).filter(function (r) { return r.url === page; })[0];
    // the saved title ends with the question you were on ("Basic Java Fundamentals · What is…")
    var qpart = saved && saved.title.indexOf(" · ") > 0 ? saved.title.split(" · ").slice(1).join(" · ").replace(/…$/, "") : "";
    var at = qpart ? items.filter(function (it) { return titleOf(it).indexOf(qpart) === 0; })[0] : null;
    var cont = document.getElementById("tq-cont");
    cont.innerHTML = (at ? "Resume" : "Start") + " <small></small> →";
    var target = at || items[0];
    var t = titleOf(target).replace(/^\d+\.\s*/, "");
    cont.querySelector("small").textContent = "Q" + num(target) + " · " + (t.length > 26 ? t.slice(0, 25).trim() + "…" : t);
    cont.onclick = function (e) { e.preventDefault(); goTo(target); };
  }
  hero();
  window.addEventListener("pageshow", hero);
})();
