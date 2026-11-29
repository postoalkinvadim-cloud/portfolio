/* Оболочка приложения: верхняя панель, меню, маршруты и права доступа. */
(function () {
  "use strict";
  var PF = window.PF = window.PF || {};
  var ui = PF.ui, esc = PF.esc, $ = PF.$;
  var LANGS = ["ru", "en"];
  var mobile = window.matchMedia("(max-width: 880px)");
  var routeId = 0;
  PF.session = null; PF.cur = null; PF.registering = false;
  PF.state.filter = "all";

  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* хранилище недоступно */ } }
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  /* ---------- язык и тема ---------- */
  function applyLang(l) {
    PF.state.lang = l; save("pf_lang", l);
    document.documentElement.lang = l;
    document.title = ui("pageTitle");
  }
  function applyTheme(t) {
    PF.state.theme = t; save("pf_theme", t);
    document.documentElement.setAttribute("data-theme", t);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute("content", t === "dark" ? "#17191c" : "#f5f1e8");
  }

  /* ---------- права ---------- */
  function role() { return PF.session && PF.session.profile ? PF.session.profile.role : null; }
  function isStaff() { var p = PF.session && PF.session.profile; return !!p && p.approved === true && (p.role === "teacher" || p.role === "admin"); }
  function isAdmin() { var p = PF.session && PF.session.profile; return !!p && p.approved === true && p.role === "admin"; }

  PF.home = function () {
    var s = PF.session;
    if (!s) return "#/login";
    var p = s.profile;
    if (!p) return "#/complete";
    if (p.role === "teacher" && !p.approved) return "#/pending";
    if (p.role === "admin" && p.approved === true) return "#/admin";
    return p.role === "student" ? "#/me" : "#/students";
  };
  PF.go = function (h) { if (location.hash === h) PF.route(); else location.hash = h; };

  /* ---------- сессия ---------- */
  function loadSession(au) {
    if (!au) { PF.session = null; return Promise.resolve(); }
    return PF.store.getUser(au.uid).catch(function () { return null; }).then(function (p) { PF.session = { auth: au, profile: p }; });
  }
  PF.reloadSession = function () { return loadSession(PF.session && PF.session.auth); };

  /* ---------- шапка и меню ---------- */
  PF.renderChrome = function () {
    var s = PF.session, p = s && s.profile;
    $("brand").textContent = ui("appName");
    $("sideToggle").setAttribute("aria-label", ui(document.body.classList.contains("side-collapsed") ? "expand" : "collapse"));
    $("themeBtn").setAttribute("aria-label", ui(PF.state.theme === "dark" ? "themeLight" : "themeDark"));
    $("themeBtn").title = ui(PF.state.theme === "dark" ? "themeLight" : "themeDark");
    Array.prototype.forEach.call(document.querySelectorAll("#langSwitch button"), function (b) { b.classList.toggle("on", b.getAttribute("data-lang") === PF.state.lang); });

    $("account").innerHTML = p
      ? '<span class="who"><b>' + esc(p.name) + "</b><small>" + esc(ui("role_" + p.role)) + '</small></span><button type="button" class="link" id="outBtn">' + esc(ui("signOut")) + "</button>"
      : (s ? '<button type="button" class="link" id="outBtn">' + esc(ui("signOut")) + "</button>" : '<a class="btn small" href="#/login">' + esc(ui("signIn")) + "</a>");

    var links = [];
    if (!s) links.push(["#/login", "go_login"]);
    if (p && p.role === "student") links.push(["#/me", "go_myPortfolio"]);
    if (isStaff()) links.push(["#/students", "go_students"]);
    if (isAdmin()) links.push(["#/admin", "go_admin"]);
    if (!s || isAdmin()) links.push(["#/demo", "go_demo"]);
    var cur = location.hash || "#/";
    $("sideApp").innerHTML = '<p class="side-h">' + esc(ui("menu")) + "</p>" + links.map(function (l) {
      return '<a class="app-link' + (cur === l[0] || (l[0] === "#/students" && /^#\/student\//.test(cur)) ? " on" : "") + '" href="' + l[0] + '">' + esc(ui(l[1])) + "</a>";
    }).join("");

    $("nav").innerHTML = PF.state.inPortfolio
      ? '<p class="side-h">' + esc(ui("sections")) + "</p>" + PF.SECTIONS.map(function (id, i) {
          return '<a href="#" data-sec="' + id + '"><span class="n">' + PF.pad(i + 1) + "</span>" + esc(ui("nav_" + id)) + "</a>";
        }).join("")
      : "";
    $("sideFoot").textContent = ui(PF.store && PF.store.mode === "firebase" ? "storageRemote" : "storageLocal");
    markActive();
  };

  function markActive() {
    if (!PF.state.inPortfolio) return;
    var cur = "home", y = window.scrollY + 140;
    PF.SECTIONS.forEach(function (id) { var el = $(id); if (el && el.offsetTop <= y) cur = id; });
    Array.prototype.forEach.call(document.querySelectorAll("#nav a"), function (a) { a.classList.toggle("on", a.getAttribute("data-sec") === cur); });
  }

  /* ---------- боковое меню ---------- */
  function toggleSide() {
    if (mobile.matches) document.body.classList.toggle("side-open");
    else { document.body.classList.toggle("side-collapsed"); save("pf_side", document.body.classList.contains("side-collapsed") ? "off" : "on"); }
    PF.renderChrome();
  }

  /* ---------- портфолио ---------- */
  PF.rerender = function () {
    var cur = PF.cur; if (!cur) return;
    var y = window.scrollY;
    var M = PF.buildModel(cur.demo ? { demo: true } : { portfolio: cur.portfolio, assess: cur.assess, owner: cur.owner });
    var C = { owner: !!cur.owner_can_edit, edit: !!cur.owner_can_edit && PF.state.editing, staff: !!cur.can_grade, demo: !!cur.demo };
    $("view").innerHTML = PF.renderPortfolio(M, C);
    PF.state.inPortfolio = true;
    document.title = (PF.tx(M.student.name) || ui("pageTitle")) + " — " + ui("pageTitle");
    PF.renderChrome();
    window.scrollTo(0, y);
  };

  function blankPortfolio() { return { profile: {}, projects: [], awards: [], activities: [], goals: [], reflections: [], contacts: {} }; }
  function blankAssess() { return { grades: [], summative: [], reviews: [], projectMarks: {} }; }

  function showPortfolio(owner, opts) {
    var uid = owner.uid;
    return Promise.all([PF.store.getPortfolio(uid), PF.store.getAssess(uid).catch(function () { return null; })]).then(function (r) {
      PF.cur = { uid: uid, owner: owner, portfolio: r[0] || blankPortfolio(), assess: r[1] || blankAssess(), demo: false, owner_can_edit: !!opts.edit, can_grade: !!opts.grade };
      PF.state.editing = !!opts.edit && !r[0];
      PF.state.filter = "all";
      PF.rerender(); window.scrollTo(0, 0);
    });
  }

  /* ---------- маршруты ---------- */
  PF.route = function () {
    var id = ++routeId, h = location.hash || "#/", parts = h.replace(/^#\//, "").split("/");
    var name = parts[0] || "", arg = parts[1];
    PF.state.inPortfolio = false; PF.cur = null;
    document.title = ui("pageTitle");
    var stale = function () { return id !== routeId; };
    var guard = function () { var t = PF.home(); if (t !== h) { PF.go(t); return true; } return false; };
    var fail = function (e) { if (!stale()) { PF.views.message("error"); PF.toast(PF.errText(e), true); } };

    if (name === "" ) { PF.go(PF.home()); return; }
    if (name === "demo") {
      PF.cur = { demo: true }; PF.state.editing = false; PF.state.filter = "all"; PF.rerender(); window.scrollTo(0, 0); return;
    }
    if (name === "login" || name === "register") {
      if (PF.session) { PF.go(PF.home()); return; }
      PF.renderChrome(); PF.views.login(name === "register" ? "up" : "in"); return;
    }
    if (!PF.session) { PF.go("#/login"); return; }
    if (name === "complete") { if (PF.session.profile) { PF.go(PF.home()); return; } PF.renderChrome(); PF.views.complete(); return; }
    if (!PF.session.profile) { PF.go("#/complete"); return; }
    var p = PF.session.profile;
    if (p.role === "teacher" && !p.approved) { if (name !== "pending") { PF.go("#/pending"); return; } PF.renderChrome(); PF.views.pending(); return; }
    if (name === "pending") { PF.go(PF.home()); return; }

    if (name === "me") {
      if (p.role !== "student") { PF.go(PF.home()); return; }
      showPortfolio(p, { edit: true, grade: false }).catch(fail); return;
    }
    if (name === "students") { if (!isStaff()) { PF.renderChrome(); PF.views.message("noAccess"); return; } PF.renderChrome(); PF.views.students().catch(fail); return; }
    if (name === "student" && arg) {
      if (!isStaff()) { PF.renderChrome(); PF.views.message("noAccess"); return; }
      PF.store.getUser(arg).then(function (u) {
        if (stale()) return;
        if (!u) { PF.renderChrome(); PF.views.message("notFound"); return; }
        return showPortfolio(u, { edit: false, grade: true });
      }).catch(fail); return;
    }
    if (name === "admin") { if (!isAdmin()) { PF.renderChrome(); PF.views.message("noAccess"); return; } PF.renderChrome(); PF.views.admin().catch(fail); return; }
    PF.renderChrome(); PF.views.message("notFound");
  };

  /* ---------- события ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("button, a");
    if (!t) return;
    if (t.hasAttribute("data-act")) { PF.handleAct(t.getAttribute("data-act")); return; }
    if (t.hasAttribute("data-f")) { PF.state.filter = t.getAttribute("data-f"); PF.rerender(); return; }
    if (t.hasAttribute("data-lang")) {
      applyLang(t.getAttribute("data-lang"));
      if (PF.cur) PF.rerender(); else { PF.renderChrome(); PF.route(); }
      return;
    }
    if (t.hasAttribute("data-sec")) {
      e.preventDefault();
      var el = $(t.getAttribute("data-sec")); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      if (mobile.matches) document.body.classList.remove("side-open");
      return;
    }
    if (t.id === "themeBtn") { applyTheme(PF.state.theme === "dark" ? "light" : "dark"); PF.renderChrome(); return; }
    if (t.id === "sideToggle") { toggleSide(); return; }
    if (t.id === "outBtn") { PF.store.signOut().then(function () { PF.session = null; PF.renderChrome(); PF.go("#/login"); }); return; }
    if (t.id === "backdrop") { document.body.classList.remove("side-open"); return; }
    if (t.classList.contains("app-link") && mobile.matches) document.body.classList.remove("side-open");
  });
  $("backdrop").addEventListener("click", function () { document.body.classList.remove("side-open"); });
  window.addEventListener("scroll", markActive, { passive: true });
  window.addEventListener("hashchange", function () { PF.route(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") document.body.classList.remove("side-open"); });

  /* ---------- запуск ---------- */
  var sl = read("pf_lang"), st = read("pf_theme");
  applyLang(LANGS.indexOf(sl) > -1 ? sl : (window.PF_CONFIG.lang || "ru"));
  applyTheme(st === "dark" || st === "light" ? st : (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  if (!mobile.matches && read("pf_side") === "off") document.body.classList.add("side-collapsed");
  $("view").innerHTML = '<p class="loading">' + esc(ui("loading")) + "</p>";

  PF.createStore().then(function (store) {
    PF.store = store;
    var first = true;
    store.onAuth(function (au) {
      if (PF.registering) return;
      loadSession(au).then(function () {
        PF.renderChrome();
        if (first) { first = false; PF.route(); }
        else if (!PF.cur || PF.cur.demo !== true) PF.go(PF.home());
      });
    });
  });
})();
