/* Экраны приложения: вход и регистрация, завершение профиля, ожидание подтверждения, список учеников, администрирование. */
(function () {
  "use strict";
  var PF = window.PF = window.PF || {};
  var ui = PF.ui, esc = PF.esc, $ = PF.$;
  var V = PF.views = {};

  function view(html) { $("view").innerHTML = html; window.scrollTo(0, 0); }

  function roleOptions() { return '<option value="student">' + esc(ui("role_student")) + '</option><option value="teacher">' + esc(ui("role_teacher")) + "</option>"; }

  /* ---------- вход / регистрация ---------- */
  V.login = function (tab) {
    tab = tab || "in";
    var local = PF.store.mode === "local";
    var google = !local ? '<button type="button" class="btn ghost wide-btn" id="gBtn">' + esc(ui("signInGoogle")) + '</button><p class="or"><span>' + esc(ui("orWord")) + "</span></p>" : "";
    var demo = local ? '<div class="local-note"><p>' + esc(ui("localBanner")) + "</p><p class=\"acc-title\">" + esc(ui("demoAccounts")) + "</p><table class=\"acc\"><tbody>" +
      "<tr><th>" + esc(ui("role_student")) + "</th><td>student@demo.kz</td><td>demo123</td></tr>" +
      "<tr><th>" + esc(ui("role_teacher")) + "</th><td>teacher@demo.kz</td><td>demo123</td></tr>" +
      "<tr><th>" + esc(ui("role_admin")) + "</th><td>admin@demo.kz</td><td>demo123</td></tr></tbody></table></div>" : "";
    var f = tab === "in"
      ? '<form id="authForm" novalidate>' + google +
        field("email", ui("email"), "email", "email") + field("password", ui("password"), "password", "current-password") +
        (local ? "" : '<p class="forgot"><button type="button" class="link" id="forgotBtn">' + esc(ui("forgotPass")) + "</button></p>") +
        '<p class="derr" id="aerr"></p><button class="btn wide-btn" type="submit">' + esc(ui("signIn")) + "</button></form>"
      : '<form id="authForm" novalidate>' + google +
        field("name", ui("fullName"), "text", "name") + field("email", ui("email"), "email", "email") + field("password", ui("password"), "password", "new-password", ui("passwordHint")) +
        '<label class="f"><span>' + esc(ui("iAm")) + '</span><select name="role" id="roleSel">' + roleOptions() + "</select></label>" +
        '<label class="f" id="gradeRow"><span>' + esc(ui("classLabel")) + '</span><input name="grade" placeholder="' + esc(ui("classHint")) + '"></label>' +
        '<p class="note" id="tNote" hidden>' + esc(ui("teacherNote")) + "</p>" +
        '<p class="derr" id="aerr"></p><button class="btn wide-btn" type="submit">' + esc(ui("signUp")) + "</button></form>";

    view('<section class="auth"><div class="auth-intro"><p class="kicker">' + esc(ui("appName")) + "</p><h1>" + esc(ui("authTitle")) + '</h1><p class="lead">' + esc(ui("authLead")) + "</p>" +
      '<p><a href="#/demo" class="more">' + esc(ui("seeDemo")) + " →</a></p>" + demo + '</div><div class="auth-form"><div class="tabs">' +
      '<a href="#/login" class="' + (tab === "in" ? "on" : "") + '">' + esc(ui("signIn")) + '</a><a href="#/register" class="' + (tab === "up" ? "on" : "") + '">' + esc(ui("signUp")) + "</a></div>" + f + "</div></section>");

    var form = $("authForm"), err = $("aerr");
    var gb = $("gBtn");
    if (gb) gb.onclick = function () { PF.store.signInGoogle().catch(function (e) { err.textContent = PF.errText(e); }); };
    var fg = $("forgotBtn");
    if (fg) fg.onclick = function () {
      err.textContent = ""; err.classList.remove("ok");
      var em = form.elements.email.value.trim();
      if (!em) { err.textContent = ui("resetNeedEmail"); form.elements.email.focus(); return; }
      PF.store.resetPassword(em).then(function () { err.classList.add("ok"); err.textContent = ui("resetSent"); }).catch(function (e) { err.textContent = PF.errText(e); });
    };
    if (tab === "up") {
      var sel = $("roleSel");
      sel.onchange = function () { var t = sel.value === "teacher"; $("gradeRow").hidden = t; $("tNote").hidden = !t; };
    }
    form.onsubmit = function (e) {
      e.preventDefault(); err.textContent = ""; err.classList.remove("ok");
      var v = {}; Array.prototype.forEach.call(form.elements, function (el) { if (el.name) v[el.name] = el.value.trim(); });
      if (!v.email || !v.password || (tab === "up" && !v.name)) { err.textContent = ui("err_fill"); return; }
      var btn = form.querySelector('button[type="submit"]'); btn.disabled = true;
      var p;
      if (tab === "in") p = PF.store.signIn(v.email, v.password);
      else {
        if (v.password.length < 6) { err.textContent = ui("err_pass"); btn.disabled = false; return; }
        PF.registering = true;
        var role = v.role === "teacher" ? "teacher" : "student";
        p = PF.store.signUp(v.email, v.password).then(function (au) {
          var prof = { name: v.name, email: au.email, role: role, approved: role === "student", grade: role === "student" ? (v.grade || "") : "", createdAt: new Date().toISOString() };
          return PF.store.createUser(au.uid, prof).then(function () {
            PF.registering = false;
            PF.session = { auth: au, profile: Object.assign({ uid: au.uid }, prof) };
            PF.renderChrome(); PF.go(PF.home());
          });
        }).catch(function (e2) { PF.registering = false; throw e2; });
      }
      p.catch(function (e2) { err.textContent = PF.errText(e2); btn.disabled = false; });
    };
  };

  function field(name, label, type, ac, hint) {
    return '<label class="f"><span>' + esc(label) + '</span><input name="' + name + '" type="' + type + '" autocomplete="' + ac + '"' + (type === "password" ? ' minlength="6"' : "") + ">" + (hint ? "<small>" + esc(hint) + "</small>" : "") + "</label>";
  }

  /* ---------- завершение профиля после входа через Google ---------- */
  V.complete = function () {
    var au = PF.session.auth;
    view('<section class="auth narrow"><div class="auth-form"><h1>' + esc(ui("completeTitle")) + '</h1><p class="lead">' + esc(ui("completeLead")) + '</p><form id="cForm" novalidate>' +
      '<label class="f"><span>' + esc(ui("fullName")) + '</span><input name="name" value="' + esc(au.displayName || "") + '"></label>' +
      '<label class="f"><span>' + esc(ui("iAm")) + '</span><select name="role" id="roleSel">' + roleOptions() + "</select></label>" +
      '<label class="f" id="gradeRow"><span>' + esc(ui("classLabel")) + '</span><input name="grade" placeholder="' + esc(ui("classHint")) + '"></label>' +
      '<p class="note" id="tNote" hidden>' + esc(ui("teacherNote")) + '</p><p class="derr" id="aerr"></p><button class="btn wide-btn" type="submit">' + esc(ui("save")) + "</button></form></div></section>");
    var sel = $("roleSel");
    sel.onchange = function () { var t = sel.value === "teacher"; $("gradeRow").hidden = t; $("tNote").hidden = !t; };
    $("cForm").onsubmit = function (e) {
      e.preventDefault();
      var f = e.target, name = f.elements.name.value.trim(), role = f.elements.role.value === "teacher" ? "teacher" : "student";
      if (!name) { $("aerr").textContent = ui("err_fill"); return; }
      var prof = { name: name, email: au.email || "", role: role, approved: role === "student", grade: role === "student" ? f.elements.grade.value.trim() : "", createdAt: new Date().toISOString() };
      PF.store.createUser(au.uid, prof).then(function () {
        PF.session.profile = Object.assign({ uid: au.uid }, prof); PF.renderChrome(); PF.go(PF.home());
      }).catch(function (e2) { $("aerr").textContent = PF.errText(e2); });
    };
  };

  /* ---------- учитель ожидает подтверждения ---------- */
  V.pending = function () {
    view('<section class="auth narrow"><div class="auth-form"><h1>' + esc(ui("pendingTitle")) + '</h1><p class="lead">' + esc(ui("pendingText")) + '</p><button class="btn" id="refBtn">' + esc(ui("refresh")) + "</button></div></section>");
    $("refBtn").onclick = function () { PF.reloadSession().then(function () { PF.go(PF.home()); PF.route(); }); };
  };

  /* ---------- список учеников (учитель) ---------- */
  V.students = function () {
    view('<section class="page"><h1 class="h1s">' + esc(ui("studentsTitle")) + '</h1><input class="search" id="q" type="search" placeholder="' + esc(ui("search")) + '"><div id="list" class="muted">' + esc(ui("loading")) + "</div></section>");
    return PF.store.listUsers("student").then(function (list) {
      list.sort(function (a, b) { return String(a.name).localeCompare(String(b.name)); });
      function draw() {
        var q = $("q").value.trim().toLowerCase();
        var rows = list.filter(function (u) { return !q || (u.name + " " + (u.grade || "")).toLowerCase().indexOf(q) > -1; });
        $("list").className = "";
        $("list").innerHTML = rows.length ? '<div class="table-wrap"><table class="people"><thead><tr><th>' + esc(ui("name")) + "</th><th>" + esc(ui("classLabel")) + "</th><th>" + esc(ui("email")) + "</th><th></th></tr></thead><tbody>" +
          rows.map(function (u) { return "<tr><td>" + esc(u.name) + "</td><td>" + esc(u.grade || "") + "</td><td>" + esc(u.email || "") + '</td><td class="act-cell"><a class="more" href="#/student/' + esc(u.uid) + '">' + esc(ui("openPortfolio")) + " →</a></td></tr>"; }).join("") +
          "</tbody></table></div>" : '<p class="empty">' + esc(ui("noStudents")) + "</p>";
      }
      draw(); $("q").oninput = draw;
    });
  };

  /* ---------- администрирование ---------- */
  V.admin = function () {
    view('<section class="page"><h1 class="h1s">' + esc(ui("adminTitle")) + '</h1><div id="adm" class="muted">' + esc(ui("loading")) + "</div></section>");
    function load() {
      return PF.store.listUsers("teacher").then(function (list) {
        var pend = list.filter(function (u) { return !u.approved; }), ok = list.filter(function (u) { return u.approved; });
        var tbl = function (arr, act) {
          return '<div class="table-wrap"><table class="people"><tbody>' + arr.map(function (u) {
            return "<tr><td>" + esc(u.name) + "</td><td>" + esc(u.email || "") + '</td><td class="act-cell"><button class="btn ' + (act === "approve" ? "" : "ghost") + '" data-uid="' + esc(u.uid) + '" data-do="' + act + '">' +
              esc(ui(act === "approve" ? "approve" : "revoke")) + "</button></td></tr>";
          }).join("") + "</tbody></table></div>";
        };
        $("adm").className = "";
        $("adm").innerHTML = "<h3>" + esc(ui("pendingTeachers")) + "</h3>" + (pend.length ? tbl(pend, "approve") : '<p class="empty">' + esc(ui("noPending")) + "</p>") +
          '<h3 class="sub">' + esc(ui("teachersList")) + "</h3>" + (ok.length ? tbl(ok, "revoke") : '<p class="empty">' + esc(ui("noTeachers")) + "</p>");
        $("adm").querySelectorAll("button[data-do]").forEach(function (b) {
          b.onclick = function () {
            PF.store.updateUser(b.getAttribute("data-uid"), { approved: b.getAttribute("data-do") === "approve" }).then(function () { PF.toast(ui("saved")); load(); }).catch(function (e) { PF.toast(PF.errText(e), true); });
          };
        });
      });
    }
    return load();
  };

  V.message = function (key) { view('<section class="page"><p class="empty">' + esc(ui(key)) + "</p></section>"); };
})();
