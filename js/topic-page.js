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

  /* ---------- tabs + filter ---------- */
  var tab = "all", input = document.getElementById("tq-filter");
  function apply() {
    var q = input ? input.value.trim().toLowerCase() : "", shown = 0;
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
