/* Techno v4.0 — Minimalist Dark/Light UI Controller */
(function () {
  const THEME_KEY = "techno_theme_v4";

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_KEY, theme);
    const btn = document.getElementById("t-theme-toggle");
    if (btn) {
      btn.setAttribute("aria-label", theme === "light" ? "Switch to dark mode" : "Switch to light mode");
      btn.innerHTML = theme === "light"
        ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>'
        : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';
    }
  }

  applyTheme(localStorage.getItem(THEME_KEY) || "dark");

  const SEARCH_INDEX = [
    { title: "Home — Learn Hub", url: "index.html", cat: "Overview" },
    { title: "Core Java Interview", url: "corejava.html", cat: "Backend" },
    { title: "Basic Java Fundamentals", url: "basicjava.html", cat: "Backend" },
    { title: "OOPs Concepts", url: "oopsconcept.html", cat: "Backend" },
    { title: "Java Collections Framework", url: "collection.html", cat: "Backend" },
    { title: "Exception Handling", url: "exception.html", cat: "Backend" },
    { title: "Multithreading & Concurrency", url: "multithreding.html", cat: "Backend" },
    { title: "Java 8 Theory & Lambdas", url: "java8theory.html", cat: "Backend" },
    { title: "Design Patterns", url: "designp.html", cat: "Architecture" },
    { title: "Hibernate & JPA", url: "hibernate.html", cat: "Backend" },
    { title: "Spring Boot Mastery", url: "springboot.html", cat: "Backend" },
    { title: "Microservices Architecture", url: "microservice.html", cat: "Architecture" },
    { title: "JUnit 5 & Mockito", url: "junit.html", cat: "Testing" },
    { title: "Apache Kafka", url: "kafka.html", cat: "Messaging" },
    { title: "Backend Engineering Track", url: "backend.html", cat: "Track" },
    { title: "Frontend Engineering Track", url: "frontend.html", cat: "Track" },
    { title: "Angular", url: "angular.html", cat: "Frontend" },
    { title: "React.js", url: "reactjs.html", cat: "Frontend" },
    { title: "Cloud & DevOps Track", url: "cloud.html", cat: "Track" },
    { title: "AWS Cloud", url: "aws.html", cat: "Cloud" },
    { title: "Google Cloud (GCP)", url: "gcp.html", cat: "Cloud" },
    { title: "Docker & Containers", url: "docker.html", cat: "DevOps" },
    { title: "Database Track", url: "database.html", cat: "Track" },
    { title: "SQL Mastery", url: "sql.html", cat: "Database" },
    { title: "PostgreSQL", url: "postgresql.html", cat: "Database" },
    { title: "MongoDB", url: "mongodb.html", cat: "Database" },
    { title: "Elasticsearch", url: "elasticsearch.html", cat: "Database" },
    { title: "AI & Generative AI Masterclass", url: "ai.html", cat: "AI" },
    { title: "Interview Programs Hub", url: "programmin.html", cat: "Coding" },
    { title: "Array Programs", url: "ArrayPrograms.html", cat: "Coding" },
    { title: "String Programs", url: "Stringprograms.html", cat: "Coding" },
    { title: "Number & Bitwise Programs", url: "numberprograms.html", cat: "Coding" },
    { title: "Java 8 Stream Programs", url: "java8programs.html", cat: "Coding" },
    { title: "Topicwise DSA", url: "topicwiseprogram.html", cat: "Coding" },
    { title: "SQL Interview Queries (56 Classic SQL)", url: "sqlqueries.html", cat: "Coding" },
    { title: "Personal Interview Playbook (60 Qs)", url: "personal-interview.html", cat: "Playbook" },
    { title: "Last Minute Grill (Revision Sheet)", url: "last-minute-grill.html", cat: "Playbook" },
    { title: "Online Compiler & IDE", url: "compiler.html", cat: "Compiler" }
  ];

  document.addEventListener("DOMContentLoaded", function () {
    applyTheme(localStorage.getItem(THEME_KEY) || "dark");

    const themeBtn = document.getElementById("t-theme-toggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        const cur = document.documentElement.getAttribute("data-theme") || "dark";
        applyTheme(cur === "dark" ? "light" : "dark");
      });
    }

    const mobBtn = document.getElementById("t-mobile-toggle");
    const navLinks = document.getElementById("t-nav-links");
    if (mobBtn && navLinks) {
      mobBtn.addEventListener("click", function () {
        navLinks.classList.toggle("mobile-open");
      });
      navLinks.querySelectorAll(".t-nav-item > .t-nav-link").forEach(function (el) {
        el.addEventListener("click", function (e) {
          if (window.innerWidth <= 980 && el.nextElementSibling && el.nextElementSibling.classList.contains("t-dropdown-menu")) {
            e.preventDefault();
            el.parentElement.classList.toggle("open");
          }
        });
      });
    }

    const prog = document.getElementById("t-progress-bar");
    if (prog) {
      window.addEventListener("scroll", function () {
        const h = document.documentElement;
        const max = h.scrollHeight - h.clientHeight;
        prog.style.width = max > 0 ? ((h.scrollTop / max) * 100).toFixed(1) + "%" : "0%";
      }, { passive: true });
    }

    const backdrop = document.getElementById("t-cmd-backdrop");
    const cmdInput = document.getElementById("t-cmd-input");
    const cmdResults = document.getElementById("t-cmd-results");
    const cmdOpenBtn = document.getElementById("t-cmd-open");

    function renderResults(q) {
      if (!cmdResults) return;
      const query = (q || "").trim().toLowerCase();
      const matches = SEARCH_INDEX.filter(function (item) {
        return !query || item.title.toLowerCase().includes(query) || item.cat.toLowerCase().includes(query);
      }).slice(0, 14);
      if (!matches.length) {
        cmdResults.innerHTML = '<div style="padding:20px;text-align:center;color:var(--t-text-dim);font-size:0.88rem;">No matching topics found.</div>';
        return;
      }
      cmdResults.innerHTML = matches.map(function (item) {
        return '<a class="t-cmd-item" href="' + item.url + '"><span>' + item.title + '</span><span class="t-cmd-item-cat">' + item.cat + '</span></a>';
      }).join("");
    }

    function openCmd() {
      if (!backdrop) return;
      backdrop.classList.add("open");
      renderResults("");
      if (cmdInput) { cmdInput.value = ""; setTimeout(function () { cmdInput.focus(); }, 30); }
    }

    function closeCmd() { if (backdrop) backdrop.classList.remove("open"); }

    if (cmdOpenBtn) cmdOpenBtn.addEventListener("click", openCmd);
    if (backdrop) backdrop.addEventListener("click", function (e) { if (e.target === backdrop) closeCmd(); });
    if (cmdInput) cmdInput.addEventListener("input", function () { renderResults(cmdInput.value); });
    document.addEventListener("keydown", function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        backdrop && backdrop.classList.contains("open") ? closeCmd() : openCmd();
      } else if (e.key === "Escape") {
        closeCmd();
      }
    });

    document.querySelectorAll("pre").forEach(function (pre) {
      if (pre.closest(".t-code-window") || pre.parentElement.classList.contains("t-pre-wrap")) return;
      const wrap = document.createElement("div");
      wrap.className = "t-pre-wrap";
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(pre);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "t-copy-btn";
      btn.textContent = "Copy";
      btn.addEventListener("click", function () {
        navigator.clipboard && navigator.clipboard.writeText(pre.innerText).then(function () {
          btn.textContent = "Copied!";
          setTimeout(function () { btn.textContent = "Copy"; }, 1600);
        });
      });
      wrap.appendChild(btn);
    });

    const pageFilter = document.getElementById("t-page-filter");
    if (pageFilter) {
      pageFilter.addEventListener("input", function () {
        const q = pageFilter.value.trim().toLowerCase();
        const targets = document.querySelectorAll("section.section-sm .card, section.section .card, section.section-sm .accordion > div, section.section-sm li");
        targets.forEach(function (el) {
          el.style.display = (!q || el.textContent.toLowerCase().includes(q)) ? "" : "none";
        });
      });
    }

    const tabBtns = document.querySelectorAll(".t-tab-btn[data-filter]");
    const modCards = document.querySelectorAll(".t-module-card[data-cat]");
    if (tabBtns.length && modCards.length) {
      tabBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          tabBtns.forEach(function (b) { b.classList.remove("active"); });
          btn.classList.add("active");
          const f = btn.getAttribute("data-filter");
          modCards.forEach(function (c) {
            const cat = c.getAttribute("data-cat") || "";
            c.style.display = (f === "all" || cat.includes(f)) ? "flex" : "none";
          });
        });
      });
    }
  });
})();


/* Techno v4.2 — Code Zoom (- / +) & Hide/Show Solution Toggles */
(function () {
  const ZOOM_KEY = "techno_code_zoom_v4";
  let codeFs = parseFloat(localStorage.getItem(ZOOM_KEY) || "0.82");
  if (isNaN(codeFs) || codeFs < 0.65 || codeFs > 1.35) codeFs = 0.82;
  document.documentElement.style.setProperty("--t-code-fs", codeFs.toFixed(2) + "rem");

  function setCodeZoom(next) {
    codeFs = Math.min(1.3, Math.max(0.66, next));
    document.documentElement.style.setProperty("--t-code-fs", codeFs.toFixed(2) + "rem");
    localStorage.setItem(ZOOM_KEY, codeFs.toFixed(2));
  }

  document.addEventListener("DOMContentLoaded", function () {
    // Upgrade existing .t-pre-wrap with Zoom (- / +) + Copy toolbar
    document.querySelectorAll(".t-pre-wrap").forEach(function (wrap) {
      const pre = wrap.querySelector("pre");
      const oldCopy = wrap.querySelector(".t-copy-btn");
      if (!pre || wrap.querySelector(".t-code-toolbar")) return;

      const bar = document.createElement("div");
      bar.className = "t-code-toolbar";

      const zoomOut = document.createElement("button");
      zoomOut.type = "button";
      zoomOut.className = "t-code-tool-btn";
      zoomOut.title = "Zoom out code";
      zoomOut.textContent = "A-";
      zoomOut.addEventListener("click", function () { setCodeZoom(codeFs - 0.08); });

      const zoomIn = document.createElement("button");
      zoomIn.type = "button";
      zoomIn.className = "t-code-tool-btn";
      zoomIn.title = "Zoom in code";
      zoomIn.textContent = "A+";
      zoomIn.addEventListener("click", function () { setCodeZoom(codeFs + 0.08); });

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "t-code-tool-btn";
      copyBtn.textContent = "Copy";
      copyBtn.addEventListener("click", function () {
        navigator.clipboard && navigator.clipboard.writeText(pre.innerText).then(function () {
          copyBtn.textContent = "Copied!";
          setTimeout(function () { copyBtn.textContent = "Copy"; }, 1600);
        });
      });

      if (oldCopy) oldCopy.remove();
      bar.appendChild(zoomOut);
      bar.appendChild(zoomIn);
      bar.appendChild(copyBtn);
      wrap.appendChild(bar);
    });

    // Individual Show/Hide Solution toggles
    document.querySelectorAll(".t-sol-toggle-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const item = btn.closest(".t-practice-item");
        const body = item && item.querySelector(".t-sol-body");
        if (!body) return;
        const isOpen = body.classList.toggle("open");
        const showLbl = btn.getAttribute("data-show-label") || "Show Solution";
        const hideLbl = btn.getAttribute("data-hide-label") || "Hide Solution";
        btn.textContent = isOpen ? hideLbl : showLbl;
      });
    });

    // Expand / Collapse All Solutions button
    document.querySelectorAll(".t-toggle-all-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const section = btn.closest(".t-practice-section");
        if (!section) return;
        const bodies = section.querySelectorAll(".t-sol-body");
        const anyClosed = Array.from(bodies).some(function (b) { return !b.classList.contains("open"); });
        bodies.forEach(function (b) {
          b.classList.toggle("open", anyClosed);
          const itemBtn = b.closest(".t-practice-item").querySelector(".t-sol-toggle-btn");
          if (itemBtn) {
            const sLbl = itemBtn.getAttribute("data-show-label") || "Show Solution";
            const hLbl = itemBtn.getAttribute("data-hide-label") || "Hide Solution";
            itemBtn.textContent = anyClosed ? hLbl : sLbl;
          }
        });
        const allShow = btn.getAttribute("data-show-label") || "Show All Solutions";
        const allHide = btn.getAttribute("data-hide-label") || "Hide All Solutions";
        btn.textContent = anyClosed ? allHide : allShow;
      });
    });
  });
})();


/* Show / Hide the "PART 2: ADVANCED" section on topic pages (choice remembered across pages) */
(function () {
  const KEY = "techno_hide_advanced_v1";

  document.addEventListener("DOMContentLoaded", function () {
    // An advanced section = the column holding a "PART …: ADVANCED" badge,
    // plus every following column in the same row until the next part badge.
    const blocks = [];
    document.querySelectorAll(".level-badge.advance").forEach(function (badge) {
      if (!/advanced/i.test(badge.textContent)) return;   // e.g. Spring Boot "PART 3: CODING PROGRAMS" stays
      const start = badge.closest("[class*='col-']");
      if (!start) return;
      let el = start;
      while (el) {
        if (el !== start && el.querySelector(".level-badge")) break;
        blocks.push(el);
        el = el.nextElementSibling;
      }
    });
    if (!blocks.length) return;
    blocks.forEach(function (b) { b.classList.add("t-adv-block"); });

    const count = blocks.reduce(function (n, b) { return n + b.querySelectorAll(".advance-card").length; }, 0);
    const label = count ? " (" + count + ")" : "";

    // Top button, inside the page's hero card
    const bar = document.createElement("div");
    bar.className = "t-adv-toggle-bar";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "t-adv-toggle-btn";
    bar.appendChild(btn);
    const hero = document.querySelector(".t-topic-hero-card");
    const filterBar = hero && hero.querySelector(".t-page-filter-bar");
    if (filterBar) filterBar.insertAdjacentElement("afterend", bar);
    else if (hero) hero.appendChild(bar);
    else return;

    // Small placeholder where the section was, so it's clear something is hidden
    const placeholder = document.createElement("div");
    placeholder.className = "col-12 mb-4 t-adv-placeholder";
    placeholder.innerHTML = '<span>Advanced section hidden</span>';
    const showHere = document.createElement("button");
    showHere.type = "button";
    showHere.className = "t-adv-toggle-btn";
    showHere.textContent = "Show Advanced" + label;
    placeholder.appendChild(showHere);
    blocks[0].insertAdjacentElement("beforebegin", placeholder);

    function apply(hidden) {
      document.body.classList.toggle("t-hide-advanced", hidden);
      btn.textContent = (hidden ? "Show Advanced" : "Hide Advanced") + label;
      btn.setAttribute("aria-pressed", hidden ? "true" : "false");
      btn.classList.toggle("is-hidden", hidden);
    }
    function set(hidden) {
      localStorage.setItem(KEY, hidden ? "1" : "0");
      apply(hidden);
    }

    apply(localStorage.getItem(KEY) === "1");
    btn.addEventListener("click", function () {
      set(!document.body.classList.contains("t-hide-advanced"));
      btn.blur();
    });
    showHere.addEventListener("click", function () { set(false); });
  });
})();

/* ---------- Study tracking for the home dashboard ----------
   Records, in this browser only: which days you studied (study calendar + streak)
   and the last pages you opened with the question you were on (Continue).
   Opening a page from Continue (#resume) scrolls back to where you left it. */
(function () {
  var KEY = "learn_activity_v1";
  var file = decodeURIComponent((location.pathname.split("/").pop() || "index.html"));
  if (!file || file === "index.html" || !/\.html?$/i.test(file)) return;

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function today() { var d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function read() {
    try { var a = JSON.parse(localStorage.getItem(KEY)); if (a && typeof a === "object") return a; } catch (e) {}
    return {};
  }
  function write(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }

  var pageName = (function () {
    var h1 = document.querySelector("h1.t-topic-h1") || document.querySelector("main h1");
    var t = h1 ? h1.textContent : document.title.split(/\s+[—|-]\s+/)[0];
    return t.replace(/\s+/g, " ").replace(/\s*\.\s*$/, "").trim() || file;
  })();

  // count this page once per day
  var a = read();
  a.days = a.days || {};
  a.seen = a.seen && a.seen.date === today() ? a.seen : { date: today(), pages: [] };
  if (a.seen.pages.indexOf(file) < 0) {
    a.seen.pages.push(file);
    a.days[today()] = (a.days[today()] || 0) + 1;
  }
  // keep about a year of days
  var keys = Object.keys(a.days).sort();
  while (keys.length > 400) delete a.days[keys.shift()];
  write(a);

  function currentQuestion() {
    var hs = document.querySelectorAll("main h3, main h4.t-practice-item-title");
    var best = null;
    for (var i = 0; i < hs.length; i++) {
      var r = hs[i].getBoundingClientRect();
      if (r.height === 0) continue;
      if (r.top < 160) best = hs[i]; else break;
    }
    if (!best) return "";
    var t = best.textContent.replace(/\s+/g, " ").trim();
    var m = t.match(/^(Q\s?\d+)\b/i);
    if (m) return m[1].replace(/\s/, "");
    return t.length > 34 ? t.slice(0, 33).trim() + "…" : t;
  }

  function remember() {
    var a = read();
    var q = window.scrollY > 200 ? currentQuestion() : "";
    var entry = { url: file, title: pageName + (q ? " · " + q : ""), y: Math.round(window.scrollY),
                  h: Math.max(0, document.documentElement.scrollHeight - window.innerHeight), ts: Date.now() };
    // furthest point read on this page, 0-100 (course cards on the home page show the average)
    var pct = entry.h > 0 ? Math.round(Math.min(1, (window.scrollY + window.innerHeight) / document.documentElement.scrollHeight) * 100) : 100;
    a.read = a.read || {};
    // counted once you scroll (a page too short to scroll counts as read)
    if ((entry.h === 0 || window.scrollY > 0) && pct > (a.read[file] || 0)) a.read[file] = pct;
    a.recent = (a.recent || []).filter(function (r) { return r.url !== file; });
    a.recent.unshift(entry);
    a.recent = a.recent.slice(0, 8);
    write(a);
  }
  var timer = null;
  window.addEventListener("scroll", function () { clearTimeout(timer); timer = setTimeout(remember, 600); }, { passive: true });
  window.addEventListener("pagehide", remember);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") remember(); });

  if (location.hash === "#resume") {
    var saved = (read().recent || []).filter(function (r) { return r.url === file; })[0];
    if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
    if (saved && saved.y > 0) {
      window.addEventListener("load", function () { setTimeout(function () { window.scrollTo(0, saved.y); }, 60); });
    }
  } else {
    remember();
  }
})();
