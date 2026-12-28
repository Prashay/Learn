/* Personal prep dashboard for index.html.
   Everything you type is stored in this browser only (localStorage). Use ⋯ > Back up to keep a copy.
   Questions and code drills come from js/questions-index.js (built by tools/build_questions.py).
   Study days and "Continue" come from js/redesign-ui.js, which records each page you open. */
(function () {
  "use strict";

  var KEY = "learn_prep_v1";
  var ACT_KEY = "learn_activity_v1";
  var QA = (window.LEARN_QA || []).slice();
  var DRILLS = (window.LEARN_DRILLS || []).slice();
  var COMPANIES = (window.LEARN_COMPANIES || []).slice(); // from Last Minute Grill tags
  /* Company logos: the company's own site icon (via Google's favicon service, only the
     company domain is sent). No domain or no network -> a coloured initials badge. */
  var LOGO_DOMAINS = {
    "wipro": "wipro.com", "kpmg": "kpmg.com", "zoominfo": "zoominfo.com", "n-able": "n-able.com",
    "sage intacct": "sage.com", "sage": "sage.com", "nineleap": "nineleap.com",
    "morgan stanley": "morganstanley.com", "infosys": "infosys.com", "tcs": "tcs.com", "accenture": "accenture.com",
    "cognizant": "cognizant.com", "hcltech": "hcltech.com", "ibm": "ibm.com", "cgi": "cgi.com", "capgemini": "capgemini.com",
    "deloitte": "deloitte.com", "ey": "ey.com", "pwc": "pwc.com", "oracle": "oracle.com", "sap": "sap.com",
    "amazon": "amazon.com", "google": "google.com", "microsoft": "microsoft.com", "walmart": "walmart.com",
    "lowe's": "lowes.com", "lowes": "lowes.com", "jpmorgan": "jpmorganchase.com", "goldman sachs": "goldmansachs.com",
    "barclays": "barclays.com", "paypal": "paypal.com", "uber": "uber.com", "flipkart": "flipkart.com",
    "tech mahindra": "techmahindra.com", "ltimindtree": "ltimindtree.com", "epam": "epam.com", "thoughtworks": "thoughtworks.com"
  };
  function companyDomain(name) {
    var k = String(name || "").trim().toLowerCase();
    return (S && S.domains && S.domains[k]) || LOGO_DOMAINS[k] || "";
  }
  function initialsBadge(name) {
    var words = String(name || "?").replace(/[^A-Za-z0-9 ]/g, " ").trim().split(/\s+/);
    var ini = (words.length > 1 ? words[0][0] + words[1][0] : (words[0] || "?").slice(0, 2)).toUpperCase();
    var h = 0; for (var i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 360;
    return '<span class="pd-logo pd-logo-ini" style="background:hsl(' + h + ',55%,42%)" aria-hidden="true">' + esc(ini) + "</span>";
  }
  function logo(name) {
    var d = companyDomain(name);
    if (!d) return initialsBadge(name);
    var fb = initialsBadge(name).replace(/"/g, "&quot;");
    return '<span class="pd-logo" aria-hidden="true"><img alt="" loading="lazy" src="https://www.google.com/s2/favicons?sz=64&domain=' + encodeURIComponent(d) +
      // a 16px reply is Google's generic globe (no logo found): use the badge instead
      '" onload="if(this.naturalWidth<=16)this.onerror()" onerror="this.onerror=null;this.parentNode.outerHTML=\'' + fb.replace(/'/g, "\\'") + '\'"></span>';
  }
  function grillCompany(name) {
    var n = String(name || "").toLowerCase();
    return COMPANIES.find(function (c) { return c.name.toLowerCase() === n; }) || null;
  }
  var root = document.getElementById("pd");
  if (!root) return;

  /* ---------- helpers ---------- */
  function $(sel, el) { return (el || document).querySelector(sel); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function ymd(d) { d = d || new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function parseYmd(s) { var p = String(s).split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function daysBetween(a, b) { return Math.round((parseYmd(b) - parseYmd(a)) / 86400000); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function load(key, def) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v && typeof v === "object" ? v : def; } catch (e) { return def; }
  }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function qKey(q) { return q.page + "|" + q.q; }
  function truncate(s, n) { s = String(s || ""); return s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s; }

  /* Answer text -> HTML: ``` fences become <pre>, everything else is escaped text */
  function answerHtml(a) {
    var parts = String(a || "").split("```");
    return parts.map(function (p, i) {
      if (i % 2) return "<pre>" + esc(p.replace(/^\n|\n$/g, "")) + "</pre>";
      return esc(p.replace(/^\n+|\n+$/g, ""));
    }).join("");
  }

  var ICONS = {
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>',
    kanban: '<rect x="3" y="3" width="5" height="14" rx="1"/><rect x="10" y="3" width="5" height="9" rx="1"/><rect x="17" y="3" width="4" height="18" rx="1"/>',
    building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>',
    cards: '<rect x="3" y="6" width="14" height="15" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>',
    mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5"/>',
    code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    gauge: '<path d="M12 14l4-4"/><path d="M3.3 19a10 10 0 1 1 17.4 0"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/>',
    notes: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
    bolt: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5V21h16"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    dots: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.3.2 1.4 1.1 2.8 2.5 2.8z"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    up: '<polyline points="3 17 9 11 13 15 21 7"/><polyline points="14 7 21 7 21 14"/>',
    down: '<polyline points="3 7 9 13 13 9 21 17"/><polyline points="14 17 21 17 21 10"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
    flag: '<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    rotate: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>'
  };
  function icon(name, size) {
    var s = size || 16;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + "</svg>";
  }

  /* ---------- data ---------- */

  function defaultIntro() {
    var me = QA.find(function (q) { return /^tell me about yourself/i.test(q.q); });
    if (!me) return "";
    var lines = me.a.split("\n").filter(function (l) { return l && !/suggested spoken answer/i.test(l); });
    return lines.slice(0, 5).join("\n");
  }
  var DEFAULT_PINS = [
    { label: "Last Minute Grill", url: "last-minute-grill.html", ic: "bolt" },
    { label: "Compiler", url: "compiler.html", ic: "code" },
    { label: "Playbook", url: "personal-interview.html", ic: "user" },
    { label: "Kafka", url: "kafka.html" },
    { label: "Spring Boot", url: "springboot.html" }
  ];

  var S = load(KEY, {});
  S.focus = S.focus || { date: ymd(), items: [] };
  S.call = S.call ? { intro: S.call.intro || "" } : { intro: defaultIntro() }; // the card holds only the intro now
  S.asked = S.asked || [];
  S.notes = S.notes || [];
  S.confidence = S.confidence || {};
  S.pins = S.pins || DEFAULT_PINS.slice();
  S.known = S.known || {};
  S.flashTopic = S.flashTopic || "";
  S.drill = S.drill || { date: "", idx: -1 };
  S.domains = S.domains || {};
  S.qmark = S.qmark || {};          // "company|question" -> "got" (strong) or "rev" (weak)

  // "Cleared", "Moved on" -> good · "Not progressed", "Expected negative" -> bad · "Awaiting" -> wait
  function statusKind(s) {
    s = String(s || "");
    if (!s || /not recorded/i.test(s)) return "none";
    if (/negative|not progressed|reject|no offer|declined|dropped/i.test(s)) return "bad";
    if (/cleared|passed|positive|moved on|offer|selected/i.test(s)) return "good";
    return "wait";
  }
  function roundsFromGrill(c) {
    var n = c && c.rounds.length ? c.rounds.length : 1;
    var out = [];
    for (var i = 1; i <= n; i++) out.push({ id: uid(), label: "Round " + i, date: "", done: true });
    return out;
  }
  // One-time move from the old stage board (Applied/HR/Tech/Offer) to interview rounds.
  if (!S.interviews) {
    S.interviews = (S.pipeline || []).map(function (p) {
      var g = grillCompany(p.name);
      var rounds = g ? roundsFromGrill(g) : (p.stage === "tech" || p.stage === "offer" ? roundsFromGrill(null) : []);
      if (p.date) rounds.push({ id: uid(), label: "Round " + (rounds.length + 1), date: p.date, done: p.date < ymd() });
      return { id: p.id || uid(), name: p.name, rounds: rounds };
    });
  }
  delete S.pipeline;
  // Companies from Last Minute Grill are added once, with the rounds the grill records as done.
  S.grillSeeded = S.grillSeeded || [];
  COMPANIES.forEach(function (c) {
    if (S.grillSeeded.indexOf(c.name) >= 0) return;
    S.grillSeeded.push(c.name);
    if (S.interviews.some(function (x) { return x.name.toLowerCase() === c.name.toLowerCase(); })) return;
    S.interviews.push({ id: uid(), name: c.name, rounds: roundsFromGrill(c) });
  });

  // Your own interview log (js/my-interviews.js).
  // First load: it replaces the guessed rounds (rounds you added later than the log are kept).
  // A later version only fills what a round is missing, e.g. its questions, so page edits stay.
  function parseAsked(list) {
    return (list || []).map(function (q) {
      var weak = /\s*⚠\s*$/.test(q);
      return { q: q.replace(/\s*⚠\s*$/, "").trim(), weak: weak };
    }).filter(function (x) { return x.q; });
  }
  function seedRound(r) {
    return { id: uid(), label: r.label, who: r.who || "", date: r.date || "", dateText: r.dateText || "", done: true,
             topics: r.topics || "", strong: r.strong || "", weak: r.weak || "", status: r.status || "", note: r.note || "",
             asked: parseAsked(r.asked) };
  }
  var MY = window.LEARN_MY_INTERVIEWS;
  if (MY && (S.myVersion || 0) < MY.version) {
    var firstLoad = !S.myVersion;
    MY.companies.forEach(function (c) {
      var iv = S.interviews.find(function (x) { return x.name.toLowerCase() === c.name.toLowerCase(); });
      if (!iv) { iv = { id: uid(), name: c.name, rounds: [] }; S.interviews.push(iv); }
      if (firstLoad || !iv.rounds.some(function (r) { return r.date || r.status || r.topics; })) {
        var lastSeed = c.rounds.reduce(function (m, r) { return r.date > m ? r.date : m; }, "");
        var keep = iv.rounds.filter(function (r) { return r.userAdded && r.date && r.date > lastSeed; });
        iv.rounds = c.rounds.map(seedRound).concat(keep);
        var last = c.rounds[c.rounds.length - 1];
        iv.finished = !keep.length && statusKind(last && last.status) === "bad";
        return;
      }
      c.rounds.forEach(function (sr) {
        var r = iv.rounds.find(function (x) {
          return x.label.toLowerCase() === sr.label.toLowerCase() && (x.date || "") === (sr.date || "");
        }) || iv.rounds.find(function (x) { return x.label.toLowerCase() === sr.label.toLowerCase(); });
        if (!r) { iv.rounds.push(seedRound(sr)); iv.rounds.sort(function (a, b) { return (a.date || "9").localeCompare(b.date || "9"); }); return; }
        ["who", "dateText", "topics", "strong", "weak", "status", "note"].forEach(function (k) { if (!r[k] && sr[k]) r[k] = sr[k]; });
        if (!(r.asked && r.asked.length)) r.asked = parseAsked(sr.asked);
      });
    });
    S.myVersion = MY.version;
  }

  // New day: finished focus items drop off, unfinished ones carry over.
  if (S.focus.date !== ymd()) {
    S.focus = { date: ymd(), items: S.focus.items.filter(function (i) { return !i.done; }) };
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast("Could not save: browser storage is full or blocked."); } }
  save();

  function activity() {
    var a = load(ACT_KEY, {});
    a.days = a.days || {};
    a.recent = a.recent || [];
    return a;
  }

  var TOPICS = (function () {
    var seen = {}, out = [];
    QA.forEach(function (q) {
      if (/^Last Minute Grill/.test(q.topic) || q.page === "personal-interview.html") return;
      if (!seen[q.topic]) { seen[q.topic] = { topic: q.topic, page: q.page }; out.push(seen[q.topic]); }
    });
    return out;
  })();
  var ALL_PAGES = (function () {
    var m = {}, out = [];
    DEFAULT_PINS.forEach(function (p) { m[p.url] = 1; out.push({ label: p.label, url: p.url }); });
    QA.forEach(function (q) {
      if (m[q.page]) return;
      m[q.page] = 1;
      out.push({ label: q.topic.replace(/^Last Minute Grill.*/, "Last Minute Grill"), url: q.page });
    });
    return out.sort(function (a, b) { return a.label.localeCompare(b.label); });
  })();

  /* ---------- toast ---------- */
  var toastEl = document.createElement("div");
  toastEl.setAttribute("role", "status");
  toastEl.style.cssText = "position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:2000;padding:9px 14px;border-radius:9px;font-size:0.85rem;font-weight:600;background:#18181b;color:#fff;border:1px solid rgba(255,255,255,.15);opacity:0;transition:opacity .2s;pointer-events:none;";
  document.body.appendChild(toastEl);
  function toast(msg) {
    toastEl.textContent = msg; toastEl.style.opacity = "1";
    clearTimeout(toast.t); toast.t = setTimeout(function () { toastEl.style.opacity = "0"; }, 2200);
  }

  /* ---------- dialog ---------- */
  var dlg = document.createElement("dialog");
  dlg.className = "pd-dlg";
  root.appendChild(dlg);
  var dlgClose = null;
  function openDialog(opts) {
    // opts: { title, body (html), foot (html), onOpen(dlg), onClose() }
    dlg.innerHTML = '<div class="pd-dlg-in"><div class="pd-dlg-hd"><h3>' + esc(opts.title) + '</h3>' +
      '<button type="button" class="pd-icon-btn" data-close aria-label="Close" style="margin-left:auto">' + icon("x") + '</button></div>' +
      '<div class="pd-dlg-body">' + opts.body + "</div>" + (opts.foot ? '<div class="pd-dlg-ft">' + opts.foot + "</div>" : "") + "</div>";
    dlgClose = opts.onClose || null;
    dlg.querySelectorAll("[data-close]").forEach(function (b) { b.addEventListener("click", closeDialog); });
    if (!dlg.open) dlg.showModal();
    if (opts.onOpen) opts.onOpen(dlg);
  }
  function closeDialog() { if (dlg.open) dlg.close(); }
  dlg.addEventListener("close", function () { if (dlgClose) { var f = dlgClose; dlgClose = null; f(); } });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) closeDialog(); });

  /* ---------- greeting ---------- */
  function streak() {
    var days = activity().days, n = 0, d = new Date();
    if (!days[ymd(d)]) d.setDate(d.getDate() - 1); // today not studied yet: count up to yesterday
    while (days[ymd(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function renderTop() {
    var h = new Date().getHours();
    var hello = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
    var nr = nextRound(), line = hello;
    if (nr) {
      var d = daysBetween(ymd(), nr.date);
      var when = d === 0 ? "today" : d === 1 ? "tomorrow" : d + " days";
      line += d <= 1 ? " — " + esc(nr.name) + " " + esc(nr.label.toLowerCase()) + " " + when
                     : " — " + when + " to " + esc(nr.name) + " " + esc(nr.label.toLowerCase());
    } else {
      line += " — what are we revising today?";
    }
    var st = streak();
    var dateStr = new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "short" });
    $("#pd-greet").innerHTML = line;
    $("#pd-greet-sub").innerHTML = esc(dateStr) + (st ? ' · <span class="pd-flame">' + icon("flame", 13) + "</span> " + st + "-day streak" : " · start a streak today");
  }

  /* ---------- shortcuts ---------- */
  function renderPins() {
    var html = S.pins.map(function (p) {
      return '<a class="pd-pill" href="' + esc(p.url) + '">' + (p.ic ? icon(p.ic, 14) : "") + esc(p.label) + "</a>";
    }).join("") + '<button type="button" class="pd-pill pd-pill-add" id="pd-pin-add">' + icon("plus", 14) + "Pin</button>";
    $("#pd-pins").innerHTML = html;
    $("#pd-pin-add").addEventListener("click", editPins);
  }
  function editPins() {
    var pinned = {}; S.pins.forEach(function (p) { pinned[p.url] = true; });
    openDialog({
      title: "Pinned shortcuts",
      body: '<p class="pd-mu" style="margin:0 0 8px">Tick the pages you want at the top of your home page.</p>' +
        ALL_PAGES.map(function (p, i) {
          return '<label class="pd-pin-row"><input type="checkbox" data-i="' + i + '"' + (pinned[p.url] ? " checked" : "") + "> " + esc(p.label) + "</label>";
        }).join(""),
      foot: '<button type="button" class="pd-btn" data-close>Cancel</button><button type="button" class="pd-btn pd-btn-pri" id="pd-pins-save">Save</button>',
      onOpen: function (d) {
        $("#pd-pins-save", d).addEventListener("click", function () {
          var keep = [];
          d.querySelectorAll("input[data-i]").forEach(function (cb) {
            if (!cb.checked) return;
            var p = ALL_PAGES[+cb.getAttribute("data-i")];
            var known = DEFAULT_PINS.find(function (x) { return x.url === p.url; });
            keep.push({ label: p.label, url: p.url, ic: known && known.ic });
          });
          // keep the user's existing order first
          var order = S.pins.map(function (p) { return p.url; });
          keep.sort(function (a, b) {
            var ia = order.indexOf(a.url), ib = order.indexOf(b.url);
            return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
          });
          S.pins = keep; save(); renderPins(); closeDialog();
        });
      }
    });
  }

  /* ---------- before the call: just your intro ---------- */
  var practice = { t: 0, timer: null };
  function introSeconds() {
    var words = (S.call.intro || "").trim().split(/\s+/).filter(Boolean).length;
    return Math.round(words / 150 * 60); // about 150 spoken words a minute
  }
  function renderCall() {
    var intro = S.call.intro || "";
    var secs = introSeconds();
    $("#pd-call-body").innerHTML = intro ?
      '<div class="pd-intro" id="pd-intro-text">' + esc(intro) + "</div>" +
      '<div class="pd-btns" style="align-items:center">' +
      '<button type="button" class="pd-btn" id="pd-intro-practice">' + icon("mic", 15) + '<span id="pd-intro-plbl">Practice 60s</span></button>' +
      '<button type="button" class="pd-btn" id="pd-intro-copy">' + icon("cards", 15) + "Copy</button>" +
      '<span class="pd-mu" style="margin-left:auto">~' + secs + " s spoken" + (secs > 75 ? " · a bit long" : "") + "</span></div>"
      : '<div class="pd-empty">Add your 60-second intro so it is one tap away before a call.</div><div class="pd-btns"><button type="button" class="pd-btn" id="pd-intro-add">Add intro</button></div>';
    var add = $("#pd-intro-add"); if (add) add.addEventListener("click", editCall);
    var cp = $("#pd-intro-copy");
    if (cp) cp.addEventListener("click", function () {
      var done = function () { toast("Intro copied"); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(intro).then(done, function () { toast("Copy blocked by the browser"); });
      else toast("Copy is not supported here");
    });
    var pr = $("#pd-intro-practice");
    if (pr) pr.addEventListener("click", togglePractice);
    setPracticeUi();
  }
  function setPracticeUi() {
    var card = $("#pd-call-card"), lbl = $("#pd-intro-plbl");
    if (card) card.classList.toggle("pd-speaking", !!practice.timer);
    if (!lbl) return;
    if (practice.timer) {
      lbl.textContent = "Stop · " + practice.t + "s";
      lbl.parentNode.classList.toggle("pd-over", practice.t > 60);
    } else {
      lbl.textContent = practice.t ? "Again (last " + practice.t + "s)" : "Practice 60s";
      lbl.parentNode.classList.remove("pd-over");
    }
  }
  function togglePractice() {
    if (practice.timer) {
      clearInterval(practice.timer); practice.timer = null;
      toast(practice.t <= 60 ? "Nice, " + practice.t + " seconds" : practice.t + " seconds: try to trim it under 60");
    } else {
      practice.t = 0;
      practice.timer = setInterval(function () { practice.t++; setPracticeUi(); }, 1000);
    }
    setPracticeUi();
  }
  function editCall() {
    openDialog({
      title: "Your 60-second intro",
      body: '<label class="pd-field"><span>Intro (about 150 words is 60 seconds)</span><textarea id="f-intro" rows="10">' + esc(S.call.intro) + "</textarea></label>" +
        '<div class="pd-mu" id="f-intro-n"></div>',
      foot: '<button type="button" class="pd-btn" data-close>Cancel</button><button type="button" class="pd-btn pd-btn-pri" id="f-save">Save</button>',
      onOpen: function (d) {
        var ta = $("#f-intro", d), n = $("#f-intro-n", d);
        function count() { var w = ta.value.trim().split(/\s+/).filter(Boolean).length; n.textContent = w + " words · ~" + Math.round(w / 150 * 60) + " s spoken"; }
        ta.addEventListener("input", count); count();
        $("#f-save", d).addEventListener("click", function () {
          S.call.intro = ta.value.trim(); save(); renderCall(); closeDialog(); toast("Saved");
        });
      }
    });
  }

  /* ---------- today's focus ---------- */
  function renderFocus() {
    var items = S.focus.items, done = items.filter(function (i) { return i.done; }).length;
    $("#pd-focus-count").textContent = items.length ? done + "/" + items.length : "";
    $("#pd-focus-list").innerHTML = items.map(function (it, i) {
      return '<div class="pd-check pd-in' + (it.done ? " done" : "") + '" data-i="' + i + '" role="checkbox" tabindex="0" aria-checked="' + it.done + '" style="animation-delay:' + (0.15 + i * 0.07) + 's">' +
        '<span class="pd-box"><svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 5.2l2 2 4-4.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="pd-tx pd-check-t">' + esc(it.t) + "</span>" +
        '<button type="button" class="pd-check-x" data-del="' + i + '" aria-label="Remove ' + esc(it.t) + '">' + icon("x", 13) + "</button></div>";
    }).join("") || '<div class="pd-empty">Add 3–5 things to revise today.</div>';
  }
  function bindFocus() {
    var list = $("#pd-focus-list");
    // toggle in place, so the tick can animate instead of the list re-drawing
    function toggle(row) {
      var i = +row.getAttribute("data-i"), it = S.focus.items[i]; it.done = !it.done; save();
      row.classList.toggle("done", it.done); row.setAttribute("aria-checked", String(it.done));
      var items = S.focus.items; $("#pd-focus-count").textContent = items.filter(function (x) { return x.done; }).length + "/" + items.length;
    }
    list.addEventListener("click", function (e) {
      var del = e.target.closest("[data-del]");
      if (del) { S.focus.items.splice(+del.getAttribute("data-del"), 1); save(); renderFocus(); return; }
      var row = e.target.closest(".pd-check"); if (row) toggle(row);
    });
    list.addEventListener("keydown", function (e) {
      var row = e.target.closest(".pd-check");
      if (row && e.target === row && (e.key === " " || e.key === "Enter")) { e.preventDefault(); toggle(row); }
    });
    $("#pd-focus-add").addEventListener("keydown", function (e) {
      if (e.key !== "Enter") return;
      var v = this.value.trim(); if (!v) return;
      S.focus.items.push({ t: v, done: false }); this.value = ""; save(); renderFocus();
    });
  }
  function addToFocus(texts) {
    texts.forEach(function (t) { if (!S.focus.items.some(function (i) { return i.t === t; })) S.focus.items.push({ t: t, done: false }); });
    save(); renderFocus();
  }

  /* ---------- continue ---------- */
  function renderContinue() {
    var rec = activity().recent.filter(function (r) { return r.url && !/index\.html$/.test(r.url); }).slice(0, 3);
    var tones = ["var(--pd-c1)", "var(--pd-c2)", "var(--pd-c3)", "var(--pd-c4)", "var(--pd-accent)"];
    $("#pd-cont").innerHTML = rec.length ? rec.map(function (r, k) {
      var parts = String(r.title || r.url).split(" · "), page = parts.shift(), q = parts.join(" · ");
      var h = 0; for (var i = 0; i < r.url.length; i++) h = (h * 31 + r.url.charCodeAt(i)) >>> 0;
      var tone = tones[h % tones.length];
      var pct = r.h > 0 ? Math.max(4, Math.min(100, Math.round(r.y / r.h * 100))) : 0;
      return '<a class="pd-in pd-cont-c" href="' + esc(r.url) + '#resume" style="--tone:' + tone + ";animation-delay:" + (0.15 + k * 0.08) + 's">' +
        '<span class="pd-cont-ic" aria-hidden="true">' + esc(page.charAt(0).toUpperCase()) + "</span>" +
        '<span class="pd-cont-w"><b>' + esc(page) + "</b>" + (q ? "<span>" + esc(q) + "</span>" : "") +
        (pct ? '<span class="pd-cont-p" title="' + pct + '% down the page"><i style="width:' + pct + '%"></i></span>' : "") + "</span>" +
        '<span class="pd-cont-go" aria-hidden="true">' + icon("arrow", 14) + "</span></a>";
    }).join("") :'<div class="pd-empty">The pages you open will show here, so you can jump back to where you were.</div>';
  }

  /* ---------- question bank per company ----------
     Two sources, merged per company: what you log here (S.asked) and the tagged questions in
     Last Minute Grill (COMPANIES). Each question can be marked "got" (strong) or "rev" (weak). */
  var CATS = [
    { label: "Java", color: "var(--pd-c1)" },
    { label: "Spring & APIs", color: "var(--pd-c2)" },
    { label: "Design & systems", color: "var(--pd-c3)" },
    { label: "HR & projects", color: "var(--pd-c4)" }
  ];
  function category(q) {
    if (/yourself|introduc|background|team size|your role|your part|project|requirement|production issue|ic role|comfortable|\bwhy\b|salary|notice|\bhld\b|assum|how many vus|loci|certif|disagree|approach/i.test(q)) return 3;
    if (/kafka|microservice|redis|cache|docker|kubernetes|ci\/cd|pipeline|design|\bsql\b|postgre|database|elastic|cloud|saga|react|mqtt|\bai\b|shard|scale|event|split|branch|student|mongo|cassandra|message|transactions across/i.test(q)) return 2;
    if (/spring|oauth|jwt|bean|@|jpa|hibernate|boot|cors|rest\b|http|status code|authenticat|authoriz|quarkus|gateway|security|api/i.test(q)) return 1;
    return 0;
  }
  function markKey(company, q) { return company.toLowerCase() + "|" + q; }
  function companyQuestions(name) {
    var n = name.toLowerCase(), out = [];
    S.asked.forEach(function (x) {
      if (x.company.toLowerCase() === n) out.push({ q: x.q, a: x.a, round: "", mineId: x.id });
    });
    var g = grillCompany(name);
    if (g) g.qs.forEach(function (x) { out.push({ q: x.q, a: x.a, round: x.round, mineId: "" }); });
    out.forEach(function (x) { x.mark = S.qmark[markKey(name, x.q)] || ""; x.cat = category(x.q); });
    return out;
  }
  function companyNames() {
    var seen = {}, out = [];
    function add(n) { var k = n.toLowerCase(); if (!seen[k]) { seen[k] = 1; out.push(n); } }
    S.asked.forEach(function (x) { add(x.company); });
    COMPANIES.forEach(function (c) { add(c.name); });
    return out;
  }
  function companiesAsked() {
    return companyNames().map(function (name) {
      var qs = companyQuestions(name);
      var last = 0; S.asked.forEach(function (x) { if (x.company.toLowerCase() === name.toLowerCase()) last = Math.max(last, x.ts); });
      return { name: name, qs: qs, count: qs.length, last: last, g: grillCompany(name),
               rev: qs.filter(function (x) { return x.mark === "rev"; }).length,
               got: qs.filter(function (x) { return x.mark === "got"; }).length };
    }).filter(function (c) { return c.count; })
      .sort(function (a, b) { return (b.last - a.last) || (b.count - a.count); });
  }
  function askedCount(name) { return companyQuestions(name).length; }

  /* ---------- interviews: rounds with a tick + date, weak and strong topics ---------- */
  function fmtDay(s) { return s ? parseYmd(s).toLocaleDateString(undefined, { day: "numeric", month: "short" }) : ""; }
  function upcoming(iv) {
    var today = ymd(), best = null;
    iv.rounds.forEach(function (r) { if (!r.done && r.date && r.date >= today && (!best || r.date < best.date)) best = r; });
    return best;
  }
  function nextRound() {
    var best = null;
    S.interviews.forEach(function (iv) {
      var r = upcoming(iv);
      if (r && (!best || r.date < best.date)) best = { name: iv.name, label: r.label, date: r.date };
    });
    return best;
  }
  function lastDone(iv) {
    var d = ""; iv.rounds.forEach(function (r) { if (r.done && r.date > d) d = r.date; }); return d;
  }
  function sortedInterviews() {
    return S.interviews.slice().sort(function (a, b) {
      var ua = upcoming(a), ub = upcoming(b);
      if (ua && ub) return ua.date.localeCompare(ub.date);
      if (ua || ub) return ua ? -1 : 1;
      if (!!a.finished !== !!b.finished) return a.finished ? 1 : -1; // finished companies last
      return lastDone(b).localeCompare(lastDone(a)) || b.rounds.length - a.rounds.length || a.name.localeCompare(b.name);
    });
  }
  function chips(list, cls) {
    var shown = list.slice(0, 3).map(function (q) { return '<span class="pd-chip ' + cls + '" title="' + esc(q) + '">' + esc(truncate(q, 30)) + "</span>"; }).join("");
    return shown + (list.length > 3 ? '<span class="pd-chip pd-chip-more">+' + (list.length - 3) + "</span>" : "");
  }
  function ivRow(iv, i) {
    var up = upcoming(iv), today = ymd();
    var steps = iv.rounds.map(function (r, k) {
      var isNext = up && r.id === up.id;
      var cls = r.done ? "ok" : isNext ? "now" : "";
      var ic = r.done ? icon("check", 13) : icon("calendar", 13);
      var dt = r.date ? (isNext ? fmtDay(r.date) + " · " + (function (n) { return n === 0 ? "today" : n === 1 ? "tomorrow" : n + " days"; })(daysBetween(today, r.date)) : fmtDay(r.date))
                      : (r.dateText || (r.done ? "done" : "no date"));
      var nq = (r.asked || []).length, nw = (r.asked || []).filter(function (x) { return x.weak; }).length;
      var tip = r.label + (r.who ? " with " + r.who : "") + (r.status ? " · " + r.status : "") +
        (nq ? " · " + nq + " questions" + (nw ? ", " + nw + " weak" : "") : "");
      return (k ? '<span class="pd-ln' + (r.done ? " f" : "") + '"></span>' : "") +
        '<button type="button" class="pd-stp" data-rd="' + iv.id + "|" + r.id + '" title="' + esc(tip) + '" aria-label="' + esc(iv.name + ", " + tip + ", " + dt) + '">' +
        '<span class="pd-dot ' + cls + " st-" + statusKind(r.status) + '" style="animation-delay:' + (k * 0.18) + 's">' + ic + "</span>" +
        '<span class="pd-stp-l">' + esc(r.label) + '</span><span class="pd-stp-d' + (isNext ? " next" : "") + '">' + esc(dt) + "</span></button>";
    }).join("");
    if (iv.finished && !up) {
      // no rounds left: the track ends in a "Done" flag
      steps += (iv.rounds.length ? '<span class="pd-ln f"></span>' : "") +
        '<span class="pd-stp"><span class="pd-dot fin" style="animation-delay:' + (iv.rounds.length * 0.18) + 's">' + icon("flag", 13) + "</span>" +
        '<span class="pd-stp-l">Done</span><span class="pd-stp-d">no rounds left</span></span>';
    } else if (!up) {
      // nothing booked: add the next round, or say there are no rounds left
      steps += (iv.rounds.length ? '<span class="pd-ln"></span>' : "") +
        '<button type="button" class="pd-stp pd-stp-add" data-add="' + iv.id + '" aria-label="Add next round for ' + esc(iv.name) + '"><span class="pd-dot add">' + icon("plus", 13) + "</span>" +
        '<span class="pd-stp-l">Next</span><span class="pd-stp-d">add date</span></button>' +
        '<button type="button" class="pd-stp pd-stp-add pd-stp-fin" data-fin="' + iv.id + '" aria-label="No rounds left with ' + esc(iv.name) + '"><span class="pd-dot add fin-q">' + icon("check", 13) + "</span>" +
        '<span class="pd-stp-l">Done</span><span class="pd-stp-d">no more</span></button>';
    }
    var qs = companyQuestions(iv.name);
    // weak / strong: your round notes (latest round first), then questions you marked
    function notes(field) {
      var out = [];
      iv.rounds.slice().reverse().forEach(function (r) {
        String(r[field] || "").split(";").forEach(function (t) { t = t.trim(); if (t && t !== "—" && out.indexOf(t) < 0) out.push(t); });
      });
      return out;
    }
    var weak = notes("weak").concat(qs.filter(function (x) { return x.mark === "rev"; }).map(function (x) { return x.q; }));
    var strong = notes("strong").concat(qs.filter(function (x) { return x.mark === "got"; }).map(function (x) { return x.q; }));
    var lastR = iv.rounds.filter(function (r) { return r.status; }).pop();
    var badge = lastR ? '<span class="pd-status ' + statusKind(lastR.status) + '" title="' + esc(lastR.label + ": " + lastR.status) + '">' + esc(truncate(lastR.status.split(";")[0], 22)) + "</span>" : "";
    var topics = (weak.length || strong.length) ?
      (weak.length ? '<div class="pd-tp"><span class="pd-tp-l wk">' + icon("down", 13) + "Weak</span><div>" + chips(weak, "wk") + "</div></div>" : "") +
      (strong.length ? '<div class="pd-tp"><span class="pd-tp-l sg">' + icon("up", 13) + "Strong</span><div>" + chips(strong, "sg") + "</div></div>" : "")
      : (qs.length ? '<button type="button" class="pd-link pd-tp-hint" data-co="' + esc(iv.name) + '">Mark ' + qs.length + " questions: weak / strong ▸</button>" : "");
    return '<div class="pd-iv" style="animation-delay:' + (i * 0.06) + 's">' + logo(iv.name) +
      '<div class="pd-iv-main"><div class="pd-iv-top"><button type="button" class="pd-iv-name" data-iv="' + iv.id + '">' + esc(iv.name) + "</button>" + badge + "</div>" +
      '<div class="pd-trk">' + steps + "</div>" + topics + "</div></div>";
  }
  /* ---------- Interviews card: one small glass card per company (12 at most), details open below ---------- */
  var GRID_MAX = 12;
  var IVG = { mv: "Next round", wt: "Awaiting", nu: "No update", cl: "Closed" };
  var IVG_ORDER = { mv: 0, wt: 1, nu: 2, cl: 3 };
  var ivSel = "", akSel = "";
  function ivGroup(iv) {
    if (iv.finished) return "cl";
    if (upcoming(iv)) return "mv";
    var last = iv.rounds.filter(function (r) { return r.status; }).pop();
    var k = last ? statusKind(last.status) : "none";
    return k === "bad" ? "cl" : k === "good" ? "mv" : k === "wait" ? "wt" : "nu";
  }
  function relDays(d) {
    if (!d) return "—";
    var n = daysBetween(d, ymd());
    return n <= 0 ? "today" : n < 14 ? n + "d" : n < 60 ? Math.round(n / 7) + "w" : Math.round(n / 30) + "mo";
  }
  function roundWhen(r) { return r.date ? fmtDay(r.date) : (r.dateText || (r.done ? "done" : "no date")); }
  // field "weak" or "strong": round notes (latest round first), then questions marked revise / got it
  function ivNotes(iv, field) {
    var out = [], mark = field === "weak" ? "rev" : "got";
    iv.rounds.slice().reverse().forEach(function (r) {
      String(r[field] || "").split(";").forEach(function (t) { t = t.trim(); if (t && t !== "—" && out.indexOf(t) < 0) out.push(t); });
    });
    companyQuestions(iv.name).forEach(function (x) { if (x.mark === mark && out.indexOf(x.q) < 0) out.push(x.q); });
    return out;
  }
  function ivList() {
    var base = sortedInterviews();
    return base.map(function (iv, i) { return { iv: iv, g: ivGroup(iv), i: i }; })
      .sort(function (a, b) { return (IVG_ORDER[a.g] - IVG_ORDER[b.g]) || (a.i - b.i); });
  }
  function ivCaps(iv, g) {
    var up = upcoming(iv), done = iv.rounds.filter(function (r) { return r.done; });
    var caps = iv.rounds.map(function (r) {
      if (!r.done) return '<i class="nx"></i>';
      var isLast = r === done[done.length - 1];
      return '<i class="' + (isLast && g === "wt" ? "cur" : isLast && g === "cl" ? "x" : "") + '"></i>';
    }).join("");
    if (g !== "cl" && !up) caps += '<i class="nx"></i>';
    return '<span class="pd-caps" aria-hidden="true">' + caps + "</span>";
  }
  function ivCard(x, k) {
    var iv = x.iv, g = x.g, up = upcoming(iv);
    var last = iv.rounds.filter(function (r) { return r.done; }).pop() || iv.rounds[iv.rounds.length - 1];
    var sl = up ? "→ " + up.label + " · " + fmtDay(up.date) : IVG[g];
    var sg = ivNotes(iv, "strong").length, wk = ivNotes(iv, "weak").length;
    return '<button type="button" class="pd-mc g-' + g + '" data-ivc="' + iv.id + '" aria-pressed="' + (ivSel === iv.id) + '" aria-controls="pd-ivd" style="animation-delay:' + (0.12 + k * 0.035).toFixed(3) + 's"' +
      ' aria-label="' + esc(iv.name + ", " + sl + (last ? ", last round " + last.label : "")) + '">' +
      '<span class="pd-mc-t">' + logo(iv.name) + '<span class="pd-mc-n">' + esc(iv.name) + "</span></span>" +
      '<span class="pd-mc-s"><span class="pd-mc-dot"></span>' + esc(sl) + "</span>" + ivCaps(iv, g) +
      '<span class="pd-mc-f"><span>' + esc(last ? last.label + " · " + roundWhen(last) : "No rounds") + "</span><span>" + relDays(lastDone(iv)) + "</span></span>" +
      '<span class="pd-mc-sw"><span class="sg" title="Strong points">' + icon("up", 11) + sg + '</span><span class="wk" title="Weak points">' + icon("down", 11) + wk + "</span></span></button>";
  }
  function ivDetail(iv) {
    var g = ivGroup(iv), up = upcoming(iv);
    var lastS = iv.rounds.filter(function (r) { return r.status; }).pop();
    var tl = iv.rounds.map(function (r, j) {
      return (j ? '<span class="pd-tl-ln"></span>' : "") +
        '<button type="button" class="pd-tl-s' + (r.done ? "" : " todo") + '" data-rd="' + iv.id + "|" + r.id + '" title="' + esc(r.label + (r.status ? " · " + r.status : "") + " · open details") + '">' +
        "<b>" + esc(r.label) + "</b><small>" + esc(roundWhen(r)) + "</small></button>";
    }).join("");
    if (!iv.finished && !up) {
      tl += (iv.rounds.length ? '<span class="pd-tl-ln dash"></span>' : "") +
        '<button type="button" class="pd-tl-s todo" data-add="' + iv.id + '" aria-label="Add the next round for ' + esc(iv.name) + '"><b>Next</b><small>add date</small></button>';
    }
    var wk = ivNotes(iv, "weak"), sg = ivNotes(iv, "strong"), nq = askedCount(iv.name);
    var nWeakQ = 0; iv.rounds.forEach(function (r) { (r.asked || []).forEach(function (q) { if (q.weak) nWeakQ++; }); });
    function pts(list, cls, label) {
      if (!list.length) return "";
      return '<div class="pd-pt-h ' + cls + '">' + icon(cls === "sg" ? "up" : "down", 12) + label + " · " + list.length + "</div>" +
        list.slice(0, 3).map(function (t) { return '<div class="pd-pt ' + cls + '" title="' + esc(t) + '">' + esc(truncate(t, 70)) + "</div>"; }).join("") +
        (list.length > 3 ? '<div class="pd-pt more">+' + (list.length - 3) + " more</div>" : "");
    }
    return '<div class="pd-mcd-h"><button type="button" class="pd-mcd-n" data-iv="' + iv.id + '" title="Edit ' + esc(iv.name) + '">' + esc(iv.name) + "</button>" +
      '<span class="pd-mc-s g-' + g + '"><span class="pd-mc-dot"></span>' + esc(lastS ? truncate(lastS.status.split(";")[0], 34) : IVG[g]) + "</span></div>" +
      (tl ? '<div class="pd-tl">' + tl + "</div>" : "") +
      (sg.length || wk.length ? '<div class="pd-pts">' + '<div>' + (pts(sg, "sg", "Strong") || '<div class="pd-pt-h sg">' + icon("up", 12) + 'Strong</div><div class="pd-mu">None noted</div>') + "</div>" +
        '<div>' + (pts(wk, "wk", "Weak") || '<div class="pd-pt-h wk">' + icon("down", 12) + 'Weak</div><div class="pd-mu">None noted</div>') + "</div></div>"
        : '<div class="pd-mu">No strong or weak points noted yet. Tap a round to add them.</div>') +
      (nWeakQ ? '<div class="pd-pt more">' + nWeakQ + " questions marked ⚠ across the rounds</div>" : "") +
      '<div class="pd-pills">' +
      '<button type="button" class="pd-pill" data-add="' + iv.id + '">' + icon("plus", 13) + "Add round</button>" +
      (iv.finished ? "" : '<button type="button" class="pd-pill" data-fin="' + iv.id + '">' + icon("flag", 13) + "Mark done</button>") +
      (nq ? '<button type="button" class="pd-pill" data-co="' + esc(iv.name) + '">Questions · ' + nq + "</button>" : "") +
      '<button type="button" class="pd-pill" data-iv="' + iv.id + '">Edit</button></div>';
  }
  function renderInterviews() {
    var list = ivList(), box = $("#pd-iv");
    $("#pd-iv-total").textContent = list.length ? list.length + " companies" : "";
    if (!list.length) {
      box.innerHTML = '<div class="pd-empty">Add a company to track each interview round, its date, and the topics you were weak and strong on.</div>';
      return;
    }
    if (ivSel && !S.interviews.some(function (x) { return x.id === ivSel; })) ivSel = "";
    var n = { mv: 0, wt: 0 }, since = null;
    list.forEach(function (x) {
      if (n[x.g] != null) n[x.g]++;
      var d = lastDone(x.iv); if (d) { var k = daysBetween(d, ymd()); if (since === null || k < since) since = k; }
    });
    var over = list.length > GRID_MAX, shown = over ? list.slice(0, GRID_MAX - 1) : list;
    var sel = ivSel && S.interviews.find(function (x) { return x.id === ivSel; });
    box.innerHTML =
      '<div class="pd-kp"><div><b>' + n.wt + "</b><span>awaiting</span></div><div><b>" + n.mv + "</b><span>next round</span></div><div><b>" + (since === null ? "—" : Math.max(0, since)) + "</b><span>days since last</span></div></div>" +
      '<div class="pd-mcg">' + shown.map(ivCard).join("") +
      (over ? '<button type="button" class="pd-mc pd-mc-more" id="pd-iv-all">All ' + list.length + " companies ▸</button>" : "") + "</div>" +
      '<div class="pd-mcd-w' + (sel ? " open" : "") + '" id="pd-ivd" aria-live="polite"><div><div class="pd-mcd">' + (sel ? ivDetail(sel) : "") + "</div></div></div>" +
      '<div class="pd-mcfoot"><span>' + (sel ? "Tap a round for its questions" : "Tap a company") + '</span><button type="button" class="pd-pill" id="pd-iv-search">' + icon("search", 13) + "All companies</button></div>";
  }
  // search box for the "All companies" popups: hides items whose text doesn't match
  function searchBox(id, ph) {
    return '<label class="pd-srch"><span class="sr-only visually-hidden">Search</span>' + icon("search", 14) + '<input id="' + id + '" type="search" placeholder="' + esc(ph) + '" autocomplete="off"></label>' +
      '<div class="pd-mu pd-srch-none" hidden>No company matches that.</div>';
  }
  function bindSearch(d, inSel, listSel, itemSel) {
    var inp = $(inSel, d), none = $(".pd-srch-none", d);
    inp.addEventListener("input", function () {
      var q = inp.value.trim().toLowerCase(), any = false;
      $(listSel, d).querySelectorAll(itemSel).forEach(function (el) {
        var hit = !q || el.textContent.toLowerCase().indexOf(q) >= 0;
        el.hidden = !hit; if (hit) any = true;
      });
      none.hidden = any;
    });
    setTimeout(function () { inp.focus(); }, 30);
  }
  function pickInterview(id) {
    ivSel = ivSel === id ? "" : id;
    var box = $("#pd-iv"), w = $("#pd-ivd");
    box.querySelectorAll("[data-ivc]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-ivc") === ivSel)); });
    var iv = ivSel && S.interviews.find(function (x) { return x.id === ivSel; });
    if (iv) $(".pd-mcd", w).innerHTML = ivDetail(iv);
    w.classList.toggle("open", !!iv);
    var f = $(".pd-mcfoot span", box); if (f) f.textContent = iv ? "Tap a round for its questions" : "Tap a company";
  }
  function showAllInterviews() {
    openDialog({
      title: "Interviews · " + S.interviews.length,
      body: searchBox("f-ivq", "Search companies, rounds, status…") + '<div class="pd-iv-list" id="f-ivl">' + sortedInterviews().map(ivRow).join("") + "</div>",
      foot: '<button type="button" class="pd-btn pd-left" id="f-new">+ Company</button><button type="button" class="pd-btn" data-close>Close</button>',
      onOpen: function (d) {
        bindSearch(d, "#f-ivq", "#f-ivl", ".pd-iv");
        $("#f-ivl", d).addEventListener("click", ivClick);
        $("#f-new", d).addEventListener("click", function () { editInterview(""); });
      }
    });
  }
  function ivClick(e) {
    var rd = e.target.closest("[data-rd]");
    if (rd) { var p = rd.getAttribute("data-rd").split("|"); showRound(p[0], p[1]); return; }
    var add = e.target.closest("[data-add]"); if (add) { editInterview(add.getAttribute("data-add"), true); return; }
    var fin = e.target.closest("[data-fin]");
    if (fin) {
      var iv = S.interviews.find(function (x) { return x.id === fin.getAttribute("data-fin"); });
      if (iv) {
        iv.finished = true; save(); renderInterviews();
        if (dlg.open && $("#f-ivl", dlg)) $("#f-ivl", dlg).innerHTML = sortedInterviews().map(ivRow).join("");
        toast(iv.name + ": all rounds done. Undo from its edit dialog.");
      }
      return;
    }
    var co = e.target.closest("[data-co]"); if (co) { showCompany(co.getAttribute("data-co")); return; }
    var nm = e.target.closest("[data-iv]"); if (nm) { editInterview(nm.getAttribute("data-iv")); return; }
    var row = e.target.closest(".pd-iv");
    if (row && !e.target.closest("button")) { var b = row.querySelector("[data-iv]"); if (b) editInterview(b.getAttribute("data-iv")); }
  }
  function editInterview(id, addRound) {
    var iv = S.interviews.find(function (x) { return x.id === id; });
    var isNew = !iv;
    // copy every field, so notes (topics, strong, weak, status) survive an edit here
    var work = iv ? iv.rounds.map(function (r) { return Object.assign({}, r); }) : [];
    if (addRound || isNew) work.push({ id: uid(), label: "Round " + (work.length + 1), date: "", done: false, userAdded: true });
    var name0 = iv ? iv.name : "";
    function roundsHtml() {
      return work.map(function (r, i) {
        return '<div class="pd-rnd" data-i="' + i + '">' +
          '<input class="pd-rnd-l" value="' + esc(r.label) + '" aria-label="Round name">' +
          '<input class="pd-rnd-d" type="date" value="' + esc(r.date) + '" aria-label="Round date">' +
          '<label class="pd-rnd-c"><input type="checkbox"' + (r.done ? " checked" : "") + "> Done</label>" +
          '<button type="button" class="pd-icon-btn pd-rnd-x" aria-label="Remove ' + esc(r.label) + '">' + icon("x", 14) + "</button></div>";
      }).join("") || '<div class="pd-mu">No rounds yet.</div>';
    }
    openDialog({
      title: isNew ? "Add company" : iv.name,
      body:
        '<label class="pd-field"><span>Company</span><input id="f-name" value="' + esc(name0) + '" placeholder="Company name" aria-describedby="f-err"></label>' +
        '<label class="pd-field"><span>Website, for the logo (e.g. wipro.com)</span><input id="f-site" value="' + esc(companyDomain(name0)) + '" placeholder="company.com"></label>' +
        '<div class="pd-field"><span>Interview rounds</span><div id="f-rounds">' + roundsHtml() + "</div>" +
        '<button type="button" class="pd-btn pd-btn-sm" id="f-addr" style="margin-top:6px">+ Round</button></div>' +
        '<label class="pd-fin-check"><input type="checkbox" id="f-fin"' + (iv && iv.finished && !addRound ? " checked" : "") + "> Done: no rounds left with this company</label>" +
        '<div class="pd-err" id="f-err" aria-live="polite"></div>' +
        (!isNew && askedCount(name0) ? '<button type="button" class="pd-link" id="f-asked" style="font-size:.85rem">Questions ' + esc(name0) + " asked (" + askedCount(name0) + ") ▸</button>" : ""),
      foot: (!isNew ? '<button type="button" class="pd-btn pd-left" id="f-del" style="color:var(--pd-red)">Delete</button>' : "") +
        '<button type="button" class="pd-btn" data-close>Cancel</button><button type="button" class="pd-btn pd-btn-pri" id="f-save">Save</button>',
      onOpen: function (d) {
        var box = $("#f-rounds", d);
        function readBack() {
          box.querySelectorAll(".pd-rnd").forEach(function (row) {
            var r = work[+row.getAttribute("data-i")];
            r.label = row.querySelector(".pd-rnd-l").value.trim() || r.label;
            r.date = row.querySelector(".pd-rnd-d").value;
            r.done = row.querySelector("input[type=checkbox]").checked;
          });
        }
        box.addEventListener("click", function (e) {
          var x = e.target.closest(".pd-rnd-x"); if (!x) return;
          readBack(); work.splice(+x.closest(".pd-rnd").getAttribute("data-i"), 1); box.innerHTML = roundsHtml();
        });
        $("#f-addr", d).addEventListener("click", function () {
          readBack(); $("#f-fin", d).checked = false; /* a new round means it isn't finished */ work.push({ id: uid(), label: "Round " + (work.length + 1), date: "", done: false, userAdded: true });
          box.innerHTML = roundsHtml();
          var rows = box.querySelectorAll(".pd-rnd-d"); if (rows.length) rows[rows.length - 1].focus();
        });
        var nameIn = $("#f-name", d);
        nameIn.addEventListener("input", function () { $("#f-err", d).textContent = ""; });
        $("#f-save", d).addEventListener("click", function () {
          var n = nameIn.value.trim();
          if (!n) { $("#f-err", d).textContent = "Enter the company name first."; nameIn.focus(); return; }
          var clash = S.interviews.some(function (x) { return x.id !== id && x.name.toLowerCase() === n.toLowerCase(); });
          if (clash) { $("#f-err", d).textContent = n + " is already on the list."; nameIn.focus(); return; }
          readBack();
          var known = grillCompany(n); if (known) n = known.name;
          var fin = $("#f-fin", d).checked && !work.some(function (r) { return !r.done && r.date && r.date >= ymd(); });
          var obj = { id: iv ? iv.id : uid(), name: n, rounds: work, finished: fin };
          if (iv) S.interviews = S.interviews.map(function (x) { return x.id === iv.id ? obj : x; }); else S.interviews.push(obj);
          var site = $("#f-site", d).value.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "");
          if (site && /^[a-z0-9.-]+\.[a-z]{2,}$/.test(site)) S.domains[n.toLowerCase()] = site;
          else if (!site) delete S.domains[n.toLowerCase()];
          save(); renderInterviews(); renderAsked(); renderTop(); closeDialog();
        });
        var asked = $("#f-asked", d); if (asked) asked.addEventListener("click", function () { showCompany(name0); });
        var del = $("#f-del", d);
        if (del) del.addEventListener("click", function () {
          if (!confirm("Remove " + iv.name + " and its rounds? Its questions stay in Asked by company.")) return;
          S.interviews = S.interviews.filter(function (x) { return x.id !== iv.id; });
          save(); renderInterviews(); renderTop(); closeDialog();
        });
        if (isNew) nameIn.focus();
        else if (addRound) { var ds = box.querySelectorAll(".pd-rnd-d"); if (ds.length) ds[ds.length - 1].focus(); }
      }
    });
  }

  /* round detail: what was covered, strong / weak, status. Opens read-only; Edit makes it a form. */
  var STATUS_SUGGEST = ["Cleared", "Awaiting", "Open", "Feedback to HR", "Moved on", "Passed to technical", "Positive", "Not progressed", "Expected negative", "Offer", "Not recorded"];
  function showRound(ivId, roundId, editing) {
    var iv = S.interviews.find(function (x) { return x.id === ivId; }); if (!iv) return;
    var r = iv.rounds.find(function (x) { return x.id === roundId; }); if (!r) return;
    var when = r.date ? parseYmd(r.date).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : (r.dateText || "No date");
    function list(txt, cls) {
      var items = String(txt || "").split(";").map(function (t) { return t.trim(); }).filter(function (t) { return t && t !== "—"; });
      return items.length ? items.map(function (t) { return '<span class="pd-chip ' + cls + '" style="white-space:normal">' + esc(t) + "</span>"; }).join("") : '<span class="pd-mu">Not recorded</span>';
    }
    var asked = r.asked || [];
    var nWeak = asked.filter(function (x) { return x.weak; }).length;
    function askedList(onlyWeak) {
      return asked.map(function (x, i) {
        if (onlyWeak && !x.weak) return "";
        return '<li class="pd-aq' + (x.weak ? " wk" : "") + '"><span class="pd-aq-n">' + (i + 1) + "</span>" +
          '<span class="pd-aq-q">' + esc(x.q) + "</span>" +
          '<button type="button" class="pd-aq-w" data-aq="' + i + '" aria-pressed="' + (x.weak ? "true" : "false") + '" title="' + (x.weak ? "Weak: tap to clear" : "Mark weak") + '" aria-label="' + (x.weak ? "Clear weak mark" : "Mark weak") + '">⚠</button></li>';
      }).join("");
    }
    var askedBlock = asked.length
      ? '<div class="pd-rd-h">Questions asked · ' + asked.length +
        (nWeak ? '<span class="pd-aq-f" role="group" aria-label="Show"><button type="button" data-qf="all" aria-pressed="true">All</button><button type="button" data-qf="wk" aria-pressed="false">⚠ Weak ' + nWeak + "</button></span>" : "") +
        '</div><ol class="pd-aq-list" id="r-aq">' + askedList(false) + "</ol>"
      : '<div class="pd-rd-h">Questions asked</div><div class="pd-mu">None recorded. Use Edit to add them.</div>';
    var view =
      '<div class="pd-rd-meta">' + icon("calendar", 14) + esc(when) + (r.who ? " · with " + esc(r.who) : "") +
      (r.status ? ' <span class="pd-status ' + statusKind(r.status) + '">' + esc(r.status) + "</span>" : "") + "</div>" +
      '<div class="pd-rd-h sg">' + icon("up", 13) + "Strong</div><div>" + list(r.strong, "sg") + "</div>" +
      '<div class="pd-rd-h wk">' + icon("down", 13) + "Weak</div><div>" + list(r.weak, "wk") + "</div>" +
      askedBlock +
      '<div class="pd-rd-h">Topics covered</div><div class="pd-tx">' + (r.topics ? esc(r.topics) : '<span class="pd-mu">Not recorded</span>') + "</div>" +
      (r.note ? '<div class="pd-rd-h">Note</div><div class="pd-tx">' + esc(r.note) + "</div>" : "");
    var form =
      '<div class="pd-fields-3" style="grid-template-columns:1fr 1fr"><label class="pd-field"><span>Round</span><input id="r-label" value="' + esc(r.label) + '"></label>' +
      '<label class="pd-field"><span>Interviewer</span><input id="r-who" value="' + esc(r.who || "") + '"></label></div>' +
      '<div class="pd-fields-3" style="grid-template-columns:1fr 1fr"><label class="pd-field"><span>Date</span><input id="r-date" type="date" value="' + esc(r.date || "") + '"></label>' +
      '<label class="pd-field"><span>Status</span><input id="r-status" list="r-st-list" value="' + esc(r.status || "") + '"><datalist id="r-st-list">' +
      STATUS_SUGGEST.map(function (s) { return '<option value="' + esc(s) + '">'; }).join("") + "</datalist></label></div>" +
      '<label class="pd-field"><span>Topics covered</span><textarea id="r-topics" rows="3">' + esc(r.topics || "") + "</textarea></label>" +
      '<label class="pd-field"><span>Strong (separate with ;)</span><input id="r-strong" value="' + esc(r.strong || "") + '"></label>' +
      '<label class="pd-field"><span>Weak (separate with ;)</span><input id="r-weak" value="' + esc(r.weak || "") + '"></label>' +
      '<label class="pd-field"><span>Questions asked: one per line, end with ⚠ if weak</span><textarea id="r-asked" rows="6">' +
      esc(asked.map(function (x) { return x.q + (x.weak ? " ⚠" : ""); }).join("\n")) + "</textarea></label>" +
      '<label class="pd-rnd-c" style="font-size:.86rem"><input type="checkbox" id="r-done"' + (r.done ? " checked" : "") + "> This round has happened</label>";
    openDialog({
      title: iv.name + " · " + r.label,
      body: editing ? form : view,
      foot: editing
        ? '<button type="button" class="pd-btn" id="r-cancel">Cancel</button><button type="button" class="pd-btn pd-btn-pri" id="r-save">Save</button>'
        : '<button type="button" class="pd-btn pd-left" id="r-edit">Edit</button>' + (askedCount(iv.name) ? '<button type="button" class="pd-btn" id="r-qs" title="Questions with answers from Last Minute Grill">Practice ▸</button>' : "") + '<button type="button" class="pd-btn" data-close>Close</button>',
      onOpen: function (d) {
        if (!editing) {
          $("#r-edit", d).addEventListener("click", function () { showRound(ivId, roundId, true); });
          var ol = $("#r-aq", d), onlyWeak = false;
          if (ol) {
            // ⚠ toggles a question's weak mark; All / Weak filters the list
            ol.parentNode.addEventListener("click", function (e) {
              var w = e.target.closest("[data-aq]");
              if (w) {
                var q = asked[+w.getAttribute("data-aq")]; q.weak = !q.weak; save();
                w.setAttribute("aria-pressed", q.weak ? "true" : "false");
                w.closest(".pd-aq").classList.toggle("wk", q.weak);
                return;
              }
              var f = e.target.closest("[data-qf]");
              if (f) {
                onlyWeak = f.getAttribute("data-qf") === "wk";
                d.querySelectorAll("[data-qf]").forEach(function (b) { b.setAttribute("aria-pressed", b === f ? "true" : "false"); });
                ol.innerHTML = askedList(onlyWeak);
              }
            });
          }
          var qb = $("#r-qs", d); if (qb) qb.addEventListener("click", function () { showCompany(iv.name); });
          return;
        }
        $("#r-cancel", d).addEventListener("click", function () { showRound(ivId, roundId); });
        $("#r-save", d).addEventListener("click", function () {
          r.label = $("#r-label", d).value.trim() || r.label;
          r.who = $("#r-who", d).value.trim();
          var nd = $("#r-date", d).value; if (nd !== r.date) { r.date = nd; if (nd) r.dateText = ""; }
          r.status = $("#r-status", d).value.trim();
          r.topics = $("#r-topics", d).value.trim();
          r.strong = $("#r-strong", d).value.trim();
          r.weak = $("#r-weak", d).value.trim();
          r.asked = parseAsked($("#r-asked", d).value.split("\n"));
          r.done = $("#r-done", d).checked;
          save(); renderInterviews(); renderTop(); toast("Saved");
          showRound(ivId, roundId);
        });
        $("#r-label", d).focus();
      }
    });
  }

  /* ---------- asked by company: tiles with topic mix, questions marked got it / revise ---------- */
  function tile(c, i) {
    var mix = [0, 0, 0, 0]; c.qs.forEach(function (x) { mix[x.cat]++; });
    var bar = mix.map(function (n, k) {
      return n ? '<span style="width:' + (n / c.count * 100).toFixed(1) + "%;background:" + CATS[k].color + ";animation-delay:" + (k * 0.08) + 's" title="' + CATS[k].label + ": " + n + '"></span>' : "";
    }).join("");
    var rounds = c.g && c.g.rounds.length ? c.g.rounds.map(function (r) {
      return r + " · " + c.qs.filter(function (x) { return x.round === r; }).length;
    }).join("&nbsp;&nbsp; ") : c.count + " question" + (c.count === 1 ? "" : "s");
    var status = c.rev ? '<span class="pd-st wk">· ' + c.rev + " to revise</span>"
      : c.got === c.count ? '<span class="pd-st sg">' + icon("check", 12) + " all revised</span>"
      : '<span class="pd-st">· tick what you know</span>';
    return '<button type="button" class="pd-tile" data-co="' + esc(c.name) + '" style="animation-delay:' + (i * 0.07) + 's">' +
      '<span class="pd-tile-h">' + logo(c.name) + '<span class="pd-tile-n">' + esc(c.name) + '</span><span class="pd-tile-c">' + c.count + "</span></span>" +
      '<span class="pd-mix" role="img" aria-label="' + esc(mix.map(function (n, k) { return n ? CATS[k].label + " " + n : ""; }).filter(Boolean).join(", ")) + '">' + bar + "</span>" +
      '<span class="pd-tile-s">' + rounds + " " + status + "</span></button>";
  }
  function legend() {
    return '<div class="pd-legend">' + CATS.map(function (c) { return '<span><b style="background:' + c.color + '"></b>' + c.label + "</span>"; }).join("") + "</div>";
  }
  /* Asked by company card: one small glass card per company (12 at most), weak questions open below */
  function akCard(c, k) {
    var mix = [0, 0, 0, 0]; c.qs.forEach(function (x) { mix[x.cat]++; });
    var pct = c.count ? Math.round(c.got / c.count * 100) : 0;
    return '<button type="button" class="pd-mc" data-akc="' + esc(c.name) + '" aria-pressed="' + (akSel === c.name) + '" aria-controls="pd-akd" style="animation-delay:' + (0.12 + k * 0.035).toFixed(3) + 's"' +
      ' aria-label="' + esc(c.name + ": " + c.count + " questions, " + c.got + " known, " + c.rev + " to revise") + '">' +
      '<span class="pd-mc-t">' + logo(c.name) + '<span class="pd-mc-n">' + esc(c.name) + "</span></span>" +
      '<span class="pd-mc-c"><b>' + c.count + "</b><span>" + pct + "% known</span></span>" +
      '<span class="pd-kbar" aria-hidden="true"><i style="width:' + pct + "%;animation-delay:" + (0.35 + k * 0.035).toFixed(3) + 's"></i></span>' +
      '<span class="pd-kmix" aria-hidden="true">' + mix.map(function (n, j) {
        return n ? '<i style="flex:' + n + ";background:" + CATS[j].color + '"></i>' : "";
      }).join("") + "</span></button>";
  }
  function akDetail(c) {
    var rev = c.qs.filter(function (x) { return x.mark === "rev"; });
    var todo = rev.length ? rev : c.qs.filter(function (x) { return !x.mark; });
    return '<div class="pd-mcd-h"><span class="pd-mcd-n" style="cursor:default">' + esc(c.name) + "</span>" +
      '<span class="pd-mu">' + c.got + " of " + c.count + " known · " + c.rev + " to revise</span></div>" +
      '<div class="pd-pt-h ' + (rev.length ? "wk" : "") + '">' + (rev.length ? icon("down", 12) + "To revise" : "Not marked yet") + "</div>" +
      todo.slice(0, 3).map(function (x) { return '<div class="pd-pt ' + (rev.length ? "wk" : "") + '" title="' + esc(x.q) + '">' + esc(truncate(x.q, 80)) + "</div>"; }).join("") +
      (todo.length > 3 ? '<div class="pd-pt more">+' + (todo.length - 3) + " more</div>" : "") +
      '<div class="pd-pills"><button type="button" class="pd-pill" data-co="' + esc(c.name) + '">' + icon("check", 13) + "Mark questions</button>" +
      (c.g ? '<a class="pd-pill" href="last-minute-grill.html?q=' + encodeURIComponent(c.name.split(" ")[0]) + '">' + icon("bolt", 13) + "Practice in Grill</a>" : "") +
      '<button type="button" class="pd-pill" data-addq="' + esc(c.name) + '">' + icon("plus", 13) + "Question</button></div>";
  }
  function renderAsked() {
    var cs = companiesAsked(), box = $("#pd-asked");
    var total = 0, got = 0, rev = 0;
    cs.forEach(function (c) { total += c.count; got += c.got; rev += c.rev; });
    $("#pd-asked-total").textContent = cs.length ? cs.length + " companies" : "";
    if (!cs.length) {
      box.innerHTML = '<div class="pd-empty">After each round, log what they asked and how you answered. It becomes your own question bank.</div>';
      return;
    }
    var sel = akSel && cs.find(function (c) { return c.name === akSel; });
    if (!sel) akSel = "";
    var over = cs.length > GRID_MAX, shown = over ? cs.slice(0, GRID_MAX - 1) : cs;
    box.innerHTML =
      '<div class="pd-kp"><div><b>' + total + "</b><span>questions</span></div><div><b>" + (total ? Math.round(got / total * 100) : 0) + "%</b><span>marked known</span></div><div><b>" + rev + "</b><span>to revise</span></div></div>" +
      '<div class="pd-mcg">' + shown.map(akCard).join("") +
      (over ? '<button type="button" class="pd-mc pd-mc-more" id="pd-asked-all">All ' + cs.length + " companies ▸</button>" : "") + "</div>" +
      '<div class="pd-mcd-w' + (sel ? " open" : "") + '" id="pd-akd" aria-live="polite"><div><div class="pd-mcd">' + (sel ? akDetail(sel) : "") + "</div></div></div>" +
      '<div class="pd-mcfoot">' + legend() + '<button type="button" class="pd-pill" id="pd-asked-list">' + icon("search", 13) + "All companies</button></div>";
  }
  function pickAsked(name) {
    akSel = akSel === name ? "" : name;
    var box = $("#pd-asked"), w = $("#pd-akd");
    box.querySelectorAll("[data-akc]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-akc") === akSel)); });
    var c = akSel && companiesAsked().find(function (x) { return x.name === akSel; });
    if (c) $(".pd-mcd", w).innerHTML = akDetail(c);
    w.classList.toggle("open", !!c);
  }
  function addAsked(company) {
    var names = {};
    S.interviews.forEach(function (c) { names[c.name] = 1; });
    companyNames().forEach(function (n) { names[n] = 1; });
    openDialog({
      title: "Log a question they asked",
      body:
        '<label class="pd-field"><span>Company</span><input id="f-co" list="f-co-list" value="' + esc(company || "") + '" aria-describedby="f-err"><datalist id="f-co-list">' +
        Object.keys(names).map(function (n) { return '<option value="' + esc(n) + '">'; }).join("") + "</datalist></label>" +
        '<label class="pd-field"><span>Question</span><input id="f-q" aria-describedby="f-err"></label>' +
        '<label class="pd-field"><span>Your answer / what to say next time</span><textarea id="f-a" rows="5"></textarea></label>' +
        '<div class="pd-field"><span>How did it go?</span><span class="pd-mark-grp"><label><input type="radio" name="f-m" value="got"> Got it</label><label><input type="radio" name="f-m" value="rev"> Need to revise</label></span></div>' +
        '<div class="pd-err" id="f-err" aria-live="polite"></div>',
      foot: '<button type="button" class="pd-btn" data-close>Cancel</button><button type="button" class="pd-btn pd-btn-pri" id="f-save">Save</button>',
      onOpen: function (d) {
        d.querySelectorAll("input").forEach(function (i) { i.addEventListener("input", function () { $("#f-err", d).textContent = ""; }); });
        $("#f-save", d).addEventListener("click", function () {
          var co = $("#f-co", d).value.trim(), q = $("#f-q", d).value.trim();
          if (!co || !q) { $("#f-err", d).textContent = !co ? "Enter the company first." : "Enter the question first."; return; }
          var known = companyNames().find(function (n) { return n.toLowerCase() === co.toLowerCase(); }); if (known) co = known;
          S.asked.push({ id: uid(), company: co, q: q, a: $("#f-a", d).value.trim(), ts: Date.now() });
          var m = d.querySelector("input[name=f-m]:checked"); if (m) S.qmark[markKey(co, q)] = m.value;
          save(); renderAsked(); renderInterviews(); closeDialog(); toast("Logged");
        });
        $(company ? "#f-q" : "#f-co", d).focus();
      }
    });
  }
  function markButtons(name, x) {
    return '<span class="pd-mark" role="group" aria-label="Mark this question">' +
      '<button type="button" class="pd-mk got" data-mk="got" aria-pressed="' + (x.mark === "got") + '" title="Got it">' + icon("check", 14) + "<span>Got it</span></button>" +
      '<button type="button" class="pd-mk rev" data-mk="rev" aria-pressed="' + (x.mark === "rev") + '" title="Revise">' + icon("refresh", 14) + "<span>Revise</span></button></span>";
  }
  function showCompany(name) {
    var c = companiesAsked().find(function (x) { return x.name.toLowerCase() === name.toLowerCase(); });
    if (!c) { addAsked(name); return; }
    name = c.name;
    var order = { rev: 0, "": 1, got: 2 };
    var groups = [];
    var mine = c.qs.filter(function (x) { return x.mineId; });
    if (mine.length) groups.push({ title: "Logged by you", qs: mine });
    var rounds = c.g ? c.g.rounds.concat([""]) : [""];
    rounds.forEach(function (r) {
      var qs = c.qs.filter(function (x) { return !x.mineId && x.round === r; });
      if (qs.length) groups.push({ title: r ? "Round " + r.slice(1) : (c.g && c.g.rounds.length ? "Other rounds" : "From Last Minute Grill"), qs: qs });
    });
    var body = '<div class="pd-mu" style="margin-bottom:10px">Mark each question. <b style="color:var(--pd-amber)">Revise</b> ones become weak topics on the Interviews card and are listed first next time.</div>' +
      groups.map(function (g) {
        var qs = g.qs.slice().sort(function (a, b) { return order[a.mark] - order[b.mark]; });
        return '<div class="pd-grp-h">' + esc(g.title) + " · " + qs.length + "</div>" + qs.map(function (x) {
          return '<div class="pd-qi ' + x.mark + '" data-q="' + esc(x.q) + '"><details><summary>' + esc(x.q) + "</summary>" +
            '<div class="pd-answer" style="max-height:none">' + (x.a ? answerHtml(x.a) : '<span class="pd-mu">No answer written yet.</span>') +
            (x.mineId ? '<div><button type="button" class="pd-link" data-del="' + x.mineId + '" style="font-size:.78rem;margin-top:4px">Delete</button></div>' : "") +
            "</div></details>" + markButtons(name, x) + "</div>";
        }).join("");
      }).join("");
    openDialog({
      title: name + " · " + c.count + " question" + (c.count === 1 ? "" : "s"),
      body: body,
      foot: '<button type="button" class="pd-btn pd-left" id="f-add">+ Question</button>' +
        (c.g ? '<a class="pd-btn" href="last-minute-grill.html?q=' + encodeURIComponent(name.split(" ")[0]) + '">Open in Grill ▸</a>' : "") +
        '<button type="button" class="pd-btn" data-close>Close</button>',
      onClose: function () { renderAsked(); renderInterviews(); },
      onOpen: function (d) {
        d.querySelectorAll(".pd-qi").forEach(function (row) {
          row.querySelectorAll("[data-mk]").forEach(function (b) {
            b.addEventListener("click", function () {
              var k = markKey(name, row.getAttribute("data-q")), v = b.getAttribute("data-mk");
              if (S.qmark[k] === v) delete S.qmark[k]; else S.qmark[k] = v;
              var now = S.qmark[k] || "";
              row.className = "pd-qi " + now;
              row.querySelectorAll("[data-mk]").forEach(function (x) { x.setAttribute("aria-pressed", String(x.getAttribute("data-mk") === now)); });
              save();
            });
          });
        });
        d.querySelectorAll("[data-del]").forEach(function (b) {
          b.addEventListener("click", function () {
            var x = S.asked.find(function (a) { return a.id === b.getAttribute("data-del"); });
            S.asked = S.asked.filter(function (a) { return a.id !== b.getAttribute("data-del"); });
            if (x) delete S.qmark[markKey(x.company, x.q)];
            save(); renderAsked(); renderInterviews();
            if (askedCount(name)) showCompany(name); else closeDialog();
          });
        });
        $("#f-add", d).addEventListener("click", function () { addAsked(name); });
      }
    });
  }
  function showCompanyList() {
    var cs = companiesAsked();
    openDialog({
      title: "Asked by company · " + cs.length,
      body: searchBox("f-coq", "Search companies…") + '<div class="pd-tiles" id="f-col">' + cs.map(tile).join("") + "</div>" + legend(),
      foot: '<button type="button" class="pd-btn pd-left" id="f-add">+ Question</button><button type="button" class="pd-btn" data-close>Close</button>',
      onOpen: function (d) {
        bindSearch(d, "#f-coq", "#f-col", ".pd-tile");
        d.querySelectorAll("[data-co]").forEach(function (b) { b.addEventListener("click", function () { showCompany(b.getAttribute("data-co")); }); });
        $("#f-add", d).addEventListener("click", function () { addAsked(""); });
      }
    });
  }

  /* ---------- flashcards ---------- */
  var flash = { cur: null, flipped: false };
  function flashPool() {
    var pool = QA.filter(function (q) { return !S.flashTopic || q.topic === S.flashTopic || (S.flashTopic === "Last Minute Grill" && /^Last Minute Grill/.test(q.topic)); });
    var unknown = pool.filter(function (q) { return !S.known[qKey(q)]; });
    return { all: pool, todo: unknown.length ? unknown : pool };
  }
  function nextFlash() {
    var p = flashPool().todo;
    if (!p.length) { flash.cur = null; renderFlash(); return; }
    var pick = p[Math.floor(Math.random() * p.length)];
    if (flash.cur && p.length > 1 && qKey(pick) === qKey(flash.cur)) pick = p[(p.indexOf(pick) + 1) % p.length];
    flash.cur = pick; flash.flipped = false; renderFlash();
  }
  function renderFlash() {
    var pool = flashPool(), knownN = pool.all.filter(function (q) { return S.known[qKey(q)]; }).length;
    $("#pd-flash-count").textContent = (S.flashTopic ? truncate(S.flashTopic, 18) + " · " : "") + (pool.all.length - knownN) + " cards ▾";
    var c = flash.cur;
    // a two-sided card: question on the front, answer on the back; Flip turns it in 3D
    $("#pd-flash").innerHTML = c ?
      '<div class="pd-flip' + (flash.flipped ? " on" : "") + '" data-f="flip" role="button" tabindex="0" aria-label="Flashcard: ' + (flash.flipped ? "showing the answer" : "showing the question") + ', tap to flip">' +
      '<div class="pd-flip-in">' +
      '<div class="pd-face pd-front"><div class="pd-flash-q">' + esc(c.q) + '</div><div class="pd-mu pd-flash-topic">' + esc(c.topic) + ' · tap to flip</div></div>' +
      '<div class="pd-face pd-back"><div class="pd-answer">' + answerHtml(c.a) + '</div><a class="pd-link" href="' + esc(c.page) + '" style="font-size:.78rem">Open page ▸</a></div>' +
      "</div></div>" +
      '<div class="pd-btns"><button type="button" class="pd-btn" data-f="flip">' + icon("rotate", 14) + '<span class="pd-flip-lbl">' + (flash.flipped ? "Question" : "Flip") + "</span></button>" +
      '<button type="button" class="pd-btn" data-f="knew">Knew it</button><button type="button" class="pd-btn" data-f="again">Again</button></div>'
      : '<div class="pd-empty">No questions found. Run tools/build_questions.py to rebuild the question file.</div>';
  }
  function bindFlash() {
    function flipCard() {
      flash.flipped = !flash.flipped;
      var card = $("#pd-flash .pd-flip"); if (!card) return renderFlash();
      card.classList.toggle("on", flash.flipped);
      card.setAttribute("aria-label", "Flashcard: " + (flash.flipped ? "showing the answer" : "showing the question") + ", tap to flip");
      var l = $("#pd-flash .pd-flip-lbl"); if (l) l.textContent = flash.flipped ? "Question" : "Flip";
    }
    $("#pd-flash").addEventListener("keydown", function (e) {
      if (e.target.classList && e.target.classList.contains("pd-flip") && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); flipCard(); }
    });
    $("#pd-flash").addEventListener("click", function (e) {
      if (e.target.closest("a")) return; // "Open page" on the back
      var b = e.target.closest("[data-f]"); if (!b || !flash.cur) return;
      var a = b.getAttribute("data-f");
      if (a === "flip") { flipCard(); }
      else if (a === "knew") { S.known[qKey(flash.cur)] = Date.now(); save(); nextFlash(); }
      else nextFlash();
    });
    $("#pd-flash-count").addEventListener("click", function () {
      var opts = ['<option value="">All topics (' + QA.length + ")</option>", '<option value="Last Minute Grill">Last Minute Grill</option>',
        '<option value="Personal Interview &amp; HR Playbook">Personal Interview &amp; HR Playbook</option>']
        .concat(TOPICS.map(function (t) { return '<option value="' + esc(t.topic) + '">' + esc(t.topic) + "</option>"; }));
      var knownN = Object.keys(S.known).length;
      openDialog({
        title: "Flashcards",
        body: '<label class="pd-field"><span>Topic</span><select id="f-topic">' + opts.join("") + "</select></label>" +
          '<p class="pd-mu" style="margin:0">Cards you mark "Knew it" are skipped until you reset them. Marked so far: ' + knownN + ".</p>",
        foot: '<button type="button" class="pd-btn pd-left" id="f-reset">Reset "Knew it"</button><button type="button" class="pd-btn" data-close>Cancel</button><button type="button" class="pd-btn pd-btn-pri" id="f-save">Use topic</button>',
        onOpen: function (d) {
          $("#f-topic", d).value = S.flashTopic;
          $("#f-save", d).addEventListener("click", function () { S.flashTopic = $("#f-topic", d).value; save(); closeDialog(); nextFlash(); });
          $("#f-reset", d).addEventListener("click", function () { S.known = {}; save(); closeDialog(); nextFlash(); toast("All cards are back in the deck"); });
        }
      });
    });
  }

  /* ---------- mock interview ---------- */
  var mock = null;
  function startMockSetup() {
    var opts = ['<option value="">Mixed: all topics</option>', '<option value="__tech">Technical only</option>', '<option value="Personal Interview &amp; HR Playbook">HR &amp; personal</option>']
      .concat(TOPICS.map(function (t) { return '<option value="' + esc(t.topic) + '">' + esc(t.topic) + "</option>"; }));
    openDialog({
      title: "Mock interview",
      body: '<label class="pd-field"><span>Questions from</span><select id="f-mtopic">' + opts.join("") + "</select></label>" +
        '<div class="pd-fields-3" style="grid-template-columns:1fr 1fr"><label class="pd-field"><span>Questions</span><select id="f-mn"><option>3</option><option selected>5</option><option>8</option></select></label>' +
        '<label class="pd-field"><span>Seconds per answer</span><select id="f-ms"><option>60</option><option selected>90</option><option>120</option><option>180</option></select></label></div>' +
        '<p class="pd-mu" style="margin:0">Answer each one out loud before you reveal the model answer, then rate yourself.</p>',
      foot: '<button type="button" class="pd-btn" data-close>Cancel</button><button type="button" class="pd-btn pd-btn-pri" id="f-go">Start</button>',
      onOpen: function (d) {
        $("#f-go", d).addEventListener("click", function () {
          var t = $("#f-mtopic", d).value;
          var pool = QA.filter(function (q) {
            if (!t) return !/^\d+\.\s/.test(q.q) || q.page !== "sqlqueries.html";
            if (t === "__tech") return q.page !== "personal-interview.html";
            return q.topic === t;
          });
          var n = +$("#f-mn", d).value;
          mock = { qs: shuffle(pool.slice()).slice(0, n), i: 0, secs: +$("#f-ms", d).value, left: 0, shown: false, scores: [], timer: null };
          if (!mock.qs.length) { toast("No questions for that topic"); return; }
          mockQuestion();
        });
      }
    });
  }
  function mockQuestion() {
    clearInterval(mock.timer);
    mock.left = mock.secs; mock.shown = false;
    renderMock();
    mock.timer = setInterval(function () {
      mock.left--;
      var t = $("#m-timer");
      if (t) { t.textContent = fmtTime(mock.left); t.classList.toggle("low", mock.left <= 10); }
      if (mock.left <= 0) { clearInterval(mock.timer); if (t) t.textContent = "Time's up"; }
    }, 1000);
  }
  function fmtTime(s) { s = Math.max(0, s); return pad(Math.floor(s / 60)) + ":" + pad(s % 60); }
  function renderMock() {
    var q = mock.qs[mock.i];
    openDialog({
      title: "Mock interview · " + (mock.i + 1) + "/" + mock.qs.length,
      body: '<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px"><span class="pd-mu">' + esc(q.topic) + '</span><span class="pd-timer" id="m-timer" style="margin-left:auto">' + fmtTime(mock.left) + "</span></div>" +
        '<div class="pd-read" style="font-weight:700">' + esc(q.q) + "</div>" +
        (mock.shown ? '<div class="pd-answer" style="max-height:none">' + answerHtml(q.a) + "</div>" : '<p class="pd-mu" style="margin:12px 0 0">Answer out loud now. Reveal when you are done.</p>'),
      foot: mock.shown ?
        '<span class="pd-mu pd-left">How did you do?</span><button type="button" class="pd-btn" data-s="0">Missed</button><button type="button" class="pd-btn" data-s="1">Partly</button><button type="button" class="pd-btn pd-btn-pri" data-s="2">Nailed it</button>'
        : '<button type="button" class="pd-btn pd-left" id="m-skip">Skip</button><button type="button" class="pd-btn pd-btn-pri" id="m-reveal">Reveal answer</button>',
      onClose: function () { if (mock) clearInterval(mock.timer); },
      onOpen: function (d) {
        var rv = $("#m-reveal", d);
        if (rv) rv.addEventListener("click", function () { mock.shown = true; clearInterval(mock.timer); renderMock(); });
        var sk = $("#m-skip", d);
        if (sk) sk.addEventListener("click", function () { mock.scores.push(-1); nextMock(); });
        d.querySelectorAll("[data-s]").forEach(function (b) { b.addEventListener("click", function () { mock.scores.push(+b.getAttribute("data-s")); nextMock(); }); });
      }
    });
  }
  function nextMock() {
    mock.i++;
    if (mock.i < mock.qs.length) { mockQuestion(); return; }
    clearInterval(mock.timer);
    var label = { "-1": "Skipped", "0": "Missed", "1": "Partly", "2": "Nailed it" };
    var good = mock.scores.filter(function (s) { return s === 2; }).length;
    var weak = mock.qs.filter(function (q, i) { return mock.scores[i] < 2; });
    openDialog({
      title: "Mock done · " + good + "/" + mock.qs.length + " nailed",
      body: mock.qs.map(function (q, i) {
        return '<div class="pd-qa-item"><div style="display:flex;gap:8px;align-items:flex-start"><div class="pd-tx" style="flex:1">' + esc(q.q) + '</div><span class="pd-score">' + label[mock.scores[i]] + "</span></div>" +
          '<a class="pd-link" href="' + esc(q.page) + '" style="font-size:.78rem">' + esc(q.topic) + " ▸</a></div>";
      }).join(""),
      foot: (weak.length ? '<button type="button" class="pd-btn pd-left" id="m-focus">Add ' + weak.length + " to Today's focus</button>" : "") +
        '<button type="button" class="pd-btn" data-close>Close</button><button type="button" class="pd-btn pd-btn-pri" id="m-again">Another round</button>',
      onOpen: function (d) {
        var f = $("#m-focus", d);
        if (f) f.addEventListener("click", function () { addToFocus(weak.map(function (q) { return truncate(q.q, 70); })); toast("Added to Today's focus"); closeDialog(); });
        $("#m-again", d).addEventListener("click", startMockSetup);
      }
    });
  }

  /* ---------- code from memory ---------- */
  function drillIndex() {
    if (!DRILLS.length) return -1;
    if (S.drill.date === ymd() && S.drill.idx >= 0 && S.drill.idx < DRILLS.length) return S.drill.idx;
    var dayNum = Math.floor(parseYmd(ymd()) / 86400000);
    return dayNum % DRILLS.length;
  }
  function renderDrill() {
    var i = drillIndex(), d = DRILLS[i];
    if (!d) { $("#pd-drill").innerHTML = '<div class="pd-empty">No programs found.</div>'; return; }
    // one line of the solution types itself out, as a hint of what you'll write
    var line = String(d.code || "").split("\n").map(function (x) { return x.trim(); })
      .filter(function (x) { return x && !/^(\/\/|\/\*|\*|import |package |public class|class |\}|@)/.test(x); })[1] || "";
    line = truncate(line, 34);
    $("#pd-drill").innerHTML = '<div class="pd-tx pd-strong">' + esc(truncate(d.title, 90)) + '</div><div class="pd-mu">Opens a blank compiler with the task at the top</div>' +
      (line ? '<div class="pd-type" aria-hidden="true"><b style="--n:' + line.length + '">' + esc(line) + "</b><i>▍</i></div>" : "") +
      '<div class="pd-btns"><a class="pd-btn" href="compiler.html?task=' + encodeURIComponent(d.title) + '">Write it ▸</a>' +
      '<button type="button" class="pd-btn" id="pd-drill-sol">Solution</button><button type="button" class="pd-btn" id="pd-drill-next">Another</button></div>';
    $("#pd-drill-sol").addEventListener("click", function () {
      openDialog({ title: d.title, body: (d.say ? '<p class="pd-tx" style="margin-top:0">' + esc(d.say) + "</p>" : "") + "<pre>" + esc(d.code) + "</pre>",
        foot: '<a class="pd-btn pd-left" href="' + esc(d.page) + '">Open page ▸</a><button type="button" class="pd-btn" data-close>Close</button>' });
    });
    $("#pd-drill-next").addEventListener("click", function () {
      var n = DRILLS.length > 1 ? (i + 1 + Math.floor(Math.random() * (DRILLS.length - 1))) % DRILLS.length : i;
      S.drill = { date: ymd(), idx: n }; save(); renderDrill();
    });
  }

  /* ---------- confidence ---------- */
  function barColor(v) { return v <= 2 ? "var(--pd-amber)" : v === 3 ? "var(--pd-accent)" : "var(--pd-green)"; }
  function renderConfidence() {
    var rated = TOPICS.filter(function (t) { return S.confidence[t.topic]; })
      .sort(function (a, b) { return S.confidence[a.topic] - S.confidence[b.topic]; });
    $("#pd-conf").innerHTML = rated.length ? rated.slice(0, 4).map(function (t) {
      var v = S.confidence[t.topic];
      return '<a href="' + esc(t.page) + '" style="display:block"><div class="pd-bar-l"><span class="pd-mu">' + esc(t.topic) + '</span><span class="pd-mu">' + v + '/5</span></div>' +
        '<div class="pd-bar"><span style="width:' + (v * 20) + "%;background:" + barColor(v) + '"></span></div></a>';
    }).join("") + (rated.length < TOPICS.length ? '<div class="pd-mu">' + (TOPICS.length - rated.length) + " topics not rated yet</div>" : "")
      : '<div class="pd-empty">Rate how sure you feel about each topic (1–5). The weakest show here first.</div><div class="pd-btns"><button type="button" class="pd-btn pd-btn-sm" id="pd-conf-start">Rate topics</button></div>';
    var s = $("#pd-conf-start"); if (s) s.addEventListener("click", rateTopics);
  }
  function rateTopics() {
    openDialog({
      title: "How confident are you?",
      body: '<p class="pd-mu" style="margin:0 0 8px">1 = shaky, 5 = could teach it. Changes save as you tap.</p>' + TOPICS.map(function (t, i) {
        var v = S.confidence[t.topic] || 0;
        return '<div class="pd-topic-row"><span class="pd-tx">' + esc(t.topic) + '</span><span class="pd-rate" data-t="' + i + '">' +
          [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" aria-pressed="' + (v === n) + '" aria-label="' + esc(t.topic) + " " + n + ' of 5">' + n + "</button>"; }).join("") + "</span></div>";
      }).join(""),
      foot: '<button type="button" class="pd-btn pd-btn-pri" data-close>Done</button>',
      onClose: renderConfidence,
      onOpen: function (d) {
        d.querySelectorAll(".pd-rate").forEach(function (grp) {
          grp.addEventListener("click", function (e) {
            var b = e.target.closest("button"); if (!b) return;
            var t = TOPICS[+grp.getAttribute("data-t")].topic, n = +b.textContent;
            S.confidence[t] = S.confidence[t] === n ? 0 : n;
            if (!S.confidence[t]) delete S.confidence[t];
            grp.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(+x.textContent === S.confidence[t])); });
            save();
          });
        });
      }
    });
  }

  /* ---------- study calendar ---------- */
  function renderCalendar() {
    var days = activity().days, cells = [], studied = 0, d = new Date();
    d.setDate(d.getDate() - 27);
    for (var i = 0; i < 28; i++) {
      var k = ymd(d), n = days[k] || 0;
      if (n) studied++;
      var lvl = n >= 3 ? "l2" : n ? "l1" : "";
      var label = d.toLocaleDateString(undefined, { day: "numeric", month: "short" }) + ": " + (n ? n + " page" + (n === 1 ? "" : "s") : "no study");
      cells.push('<span class="' + lvl + (i === 27 ? " today" : "") + '" title="' + esc(label) + '" style="animation-delay:' + (0.3 + i * 0.025).toFixed(3) + 's"></span>');
      d.setDate(d.getDate() + 1);
    }
    $("#pd-cal").innerHTML = cells.join("");
    $("#pd-cal").setAttribute("aria-label", "Study calendar: " + studied + " of the last 28 days studied");
    $("#pd-cal-count").textContent = studied + " day" + (studied === 1 ? "" : "s");
  }

  /* ---------- quick notes ---------- */
  function renderNotes() {
    var ns = S.notes.slice().sort(function (a, b) { return b.ts - a.ts; });
    $("#pd-notes").innerHTML = ns.length ? ns.slice(0, 3).map(function (n) {
      return '<button type="button" class="pd-note" data-id="' + n.id + '"><div class="pd-tx">' + esc(n.t) + "</div></button>";
    }).join("") + (ns.length > 3 ? '<button type="button" class="pd-link" id="pd-notes-all" style="font-size:.8rem">All ' + ns.length + " notes ▸</button>" : "")
      : '<div class="pd-empty">Lines to remember for the next call.</div>';
    var all = $("#pd-notes-all"); if (all) all.addEventListener("click", allNotes);
  }
  function editNote(id) {
    var n = S.notes.find(function (x) { return x.id === id; }) || { id: "", t: "" };
    openDialog({
      title: n.id ? "Edit note" : "New note",
      body: '<label class="pd-field"><span>Note</span><textarea id="f-note" rows="5" aria-describedby="f-err">' + esc(n.t) + '</textarea></label><div class="pd-err" id="f-err" aria-live="polite"></div>',
      foot: (n.id ? '<button type="button" class="pd-btn pd-left" id="f-del" style="color:var(--pd-red)">Delete</button>' : "") +
        '<button type="button" class="pd-btn" data-close>Cancel</button><button type="button" class="pd-btn pd-btn-pri" id="f-save">Save</button>',
      onOpen: function (d) {
        var ta = $("#f-note", d); ta.focus();
        ta.addEventListener("input", function () { $("#f-err", d).textContent = ""; });
        $("#f-save", d).addEventListener("click", function () {
          var t = ta.value.trim();
          if (!t) { $("#f-err", d).textContent = "Write something first."; return; }
          if (n.id) { n.t = t; n.ts = Date.now(); } else S.notes.push({ id: uid(), t: t, ts: Date.now() });
          save(); renderNotes(); closeDialog();
        });
        var del = $("#f-del", d);
        if (del) del.addEventListener("click", function () { S.notes = S.notes.filter(function (x) { return x.id !== n.id; }); save(); renderNotes(); closeDialog(); });
      }
    });
  }
  function allNotes() {
    var ns = S.notes.slice().sort(function (a, b) { return b.ts - a.ts; });
    openDialog({
      title: "Notes · " + ns.length,
      body: '<label class="pd-field"><span>Search</span><input id="f-ns" placeholder="Filter notes"></label><div id="f-nl">' + ns.map(function (n) {
        return '<button type="button" class="pd-note pd-qa-item" data-id="' + n.id + '"><div class="pd-tx" style="-webkit-line-clamp:4">' + esc(n.t) + "</div></button>";
      }).join("") + "</div>",
      foot: '<button type="button" class="pd-btn pd-left" id="f-new">+ Note</button><button type="button" class="pd-btn" data-close>Close</button>',
      onOpen: function (d) {
        $("#f-ns", d).addEventListener("input", function () {
          var v = this.value.toLowerCase();
          d.querySelectorAll("#f-nl .pd-note").forEach(function (b) { b.style.display = b.textContent.toLowerCase().indexOf(v) >= 0 ? "" : "none"; });
        });
        d.querySelectorAll("#f-nl .pd-note").forEach(function (b) { b.addEventListener("click", function () { editNote(b.getAttribute("data-id")); }); });
        $("#f-new", d).addEventListener("click", function () { editNote(""); });
      }
    });
  }

  /* ---------- ⋯ menu: backup / restore / reset ---------- */
  function bindMenu() {
    var btn = $("#pd-menu-btn"), pop = $("#pd-menu");
    btn.addEventListener("click", function (e) { e.stopPropagation(); pop.hidden = !pop.hidden; btn.setAttribute("aria-expanded", String(!pop.hidden)); });
    document.addEventListener("click", function (e) { if (!pop.hidden && !pop.contains(e.target)) { pop.hidden = true; btn.setAttribute("aria-expanded", "false"); } });
    // course card style for the track pages (read by js/track-page.js); the menu stays open
    var CS_KEY = "learn_cardstyle_v1", CS_NAME = { "": "Icon", a: "Photo", b: "Duotone", c: "Side photo" };
    function paintCs() {
      var cur = ""; try { cur = localStorage.getItem(CS_KEY) || ""; } catch (e) {}
      pop.querySelectorAll("[data-cs]").forEach(function (x) { x.setAttribute("aria-pressed", String(x.getAttribute("data-cs") === cur)); });
    }
    paintCs();
    pop.addEventListener("click", function (e) {
      var cs = e.target.closest("[data-cs]");
      if (cs) {
        var v = cs.getAttribute("data-cs");
        try { if (v) localStorage.setItem(CS_KEY, v); else localStorage.removeItem(CS_KEY); } catch (err) {}
        paintCs(); toast("Course cards: " + CS_NAME[v] + " · shows on Backend and Core Java");
        return;
      }
      var b = e.target.closest("[data-m]"); if (!b) return;
      pop.hidden = true;
      var m = b.getAttribute("data-m");
      if (m === "backup") {
        var blob = new Blob([JSON.stringify({ app: "learn-prep", version: 1, saved: new Date().toISOString(), prep: S, activity: activity() }, null, 2)], { type: "application/json" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob); a.download = "learn-prep-backup-" + ymd() + ".json";
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
        toast("Backup downloaded");
      } else if (m === "restore") {
        var inp = document.createElement("input"); inp.type = "file"; inp.accept = "application/json,.json";
        inp.addEventListener("change", function () {
          var f = inp.files && inp.files[0]; if (!f) return;
          var r = new FileReader();
          r.onload = function () {
            try {
              var data = JSON.parse(r.result);
              if (!data || data.app !== "learn-prep" || typeof data.prep !== "object") throw new Error("not a Learn backup");
              if (!confirm("Replace what is on this page with the backup from " + String(data.saved || "").slice(0, 10) + "?")) return;
              localStorage.setItem(KEY, JSON.stringify(data.prep));
              if (data.activity) localStorage.setItem(ACT_KEY, JSON.stringify(data.activity));
              location.reload();
            } catch (err) { toast("That file is not a Learn backup."); }
          };
          r.readAsText(f);
        });
        inp.click();
      } else if (m === "intro") {
        S.call = { intro: defaultIntro() }; save(); renderCall(); toast("Intro reset from the Playbook");
      } else if (m === "reset") {
        if (!confirm("Clear everything on this page (focus, pipeline, notes, ratings, study history)? This cannot be undone. Download a backup first if unsure.")) return;
        localStorage.removeItem(KEY); localStorage.removeItem(ACT_KEY); location.reload();
      }
    });
  }

  /* ---------- wire up ---------- */
  function init() {
    renderTop(); renderPins(); renderCall(); renderFocus(); bindFocus(); renderContinue();
    renderInterviews(); renderAsked(); nextFlash(); bindFlash(); renderDrill(); renderConfidence(); renderCalendar(); renderNotes(); bindMenu(); renderCourseProgress();
    $("#pd-call-edit").addEventListener("click", editCall);
    $("#pd-iv-add").addEventListener("click", function () { editInterview(""); });
    $("#pd-iv").addEventListener("click", function (e) {
      if (e.target.closest("#pd-iv-all, #pd-iv-search")) { showAllInterviews(); return; }
      var c = e.target.closest("[data-ivc]"); if (c) { pickInterview(c.getAttribute("data-ivc")); return; }
      ivClick(e);
    });
    $("#pd-asked-add").addEventListener("click", function () { addAsked(""); });
    $("#pd-asked").addEventListener("click", function (e) {
      if (e.target.closest("#pd-asked-all, #pd-asked-list")) { showCompanyList(); return; }
      var c = e.target.closest("[data-akc]"); if (c) { pickAsked(c.getAttribute("data-akc")); return; }
      var a = e.target.closest("[data-addq]"); if (a) { addAsked(a.getAttribute("data-addq")); return; }
      var b = e.target.closest("[data-co]"); if (b) showCompany(b.getAttribute("data-co"));
    });
    // a soft light follows the pointer across these two cards
    ["#pd-iv", "#pd-asked"].forEach(function (sel) {
      var card = $(sel).closest(".pd-card"); if (!card) return;
      card.classList.add("pd-lq");
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty("--mx", (e.clientX - r.left) + "px"); card.style.setProperty("--my", (e.clientY - r.top) + "px");
      });
    });
    $("#pd-mock-start").addEventListener("click", startMockSetup);
    $("#pd-conf-rate").addEventListener("click", rateTopics);
    $("#pd-note-add").addEventListener("click", function () { editNote(""); });
    $("#pd-notes").addEventListener("click", function (e) { var b = e.target.closest(".pd-note"); if (b) editNote(b.getAttribute("data-id")); });
    $("#pd-mock-count").textContent = QA.length + " questions";
    // another tab (or a page you studied) changed the data: refresh what depends on it
    window.addEventListener("storage", function (e) {
      if (e.key === ACT_KEY) { renderCalendar(); renderContinue(); renderTop(); renderCourseProgress(); }
      if (e.key === KEY) { S = load(KEY, S); renderAll(); }
    });
    window.addEventListener("pageshow", function () { renderCalendar(); renderContinue(); renderTop(); renderCourseProgress(); });
  }
  // course cards: % read = average of how far you scrolled each of the course's pages
  function renderCourseProgress() {
    var a = load(ACT_KEY, {}), read = a.read || {};
    (a.recent || []).forEach(function (r) { // pages visited before read % was recorded
      if (r.url && read[r.url] == null && r.h > 0) read[r.url] = Math.min(100, Math.round(r.y / r.h * 100));
    });
    document.querySelectorAll(".t-cover[data-pages]").forEach(function (card) {
      var pages = card.getAttribute("data-pages").split(/\s+/).filter(Boolean);
      var sum = 0; pages.forEach(function (p) { sum += read[p] || 0; });
      var pct = pages.length ? Math.round(sum / pages.length) : 0;
      var bar = card.querySelector(".t-prog b"), lbl = card.querySelector(".t-prog span");
      if (bar) bar.style.width = pct + "%";
      if (lbl) lbl.textContent = pct ? pct + "% read" : "Not started";
      card.setAttribute("aria-label", card.querySelector(".t-card-title").textContent + ", " + (pct ? pct + "% read" : "not started"));
    });
  }
  function renderAll() { renderTop(); renderPins(); renderCall(); renderFocus(); renderInterviews(); renderAsked(); renderFlash(); renderDrill(); renderConfidence(); renderNotes(); }
  init();

  // Tracks and Modules cards rise in as they scroll into view (skipped when less motion is asked for)
  (function revealOnScroll() {
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var cards = document.querySelectorAll(".t-bento-grid > .t-card, .t-modules-grid > .t-module-card");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, i = Array.prototype.indexOf.call(el.parentNode.children, el);
        el.style.transitionDelay = (i % 4) * 0.07 + "s";
        el.classList.add("pd-seen");
        setTimeout(function () { el.style.transitionDelay = ""; }, 900); // so hover isn't delayed later
        io.unobserve(el);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    cards.forEach(function (el) { el.classList.add("pd-reveal"); io.observe(el); });
  })();
})();
