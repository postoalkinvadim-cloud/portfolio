/* Страница портфолио: сборка модели данных, отрисовка и редакторы.
   Права:
   - владелец (ученик) редактирует профиль, проекты, награды, внеурочную жизнь, цели, дневник, контакты;
   - учитель (staff) выставляет оценки, СОР/СОЧ, оценки проектов и пишет отзывы. */
(function () {
  "use strict";
  var PF = window.PF = window.PF || {};
  var ui = PF.ui, tx = PF.tx, esc = PF.esc, pad = PF.pad;

  PF.SECTIONS = ["home", "about", "grades", "projects", "awards", "activities", "reflection", "reviews", "contacts"];

  /* ---------------- модель ---------------- */
  PF.buildModel = function (src) {
    if (src.demo) {
      var d = window.PF_DEMO;
      return { demo: true, student: d.student, grades: d.grades, summative: d.summative, projects: d.projects, awards: d.awards,
        activities: d.activities, goals: d.goals, reflections: d.reflections, reviews: d.reviews, projectMarks: d.projectMarks,
        contacts: d.contacts, updated: d.updated };
    }
    var p = src.portfolio || {}, pr = p.profile || {}, a = src.assess || {}, o = src.owner || {}, c = p.contacts || {};
    var links = [];
    if (c.link) { var host = c.link; try { host = new URL(c.link).hostname.replace(/^www\./, ""); } catch (e) { } links.push({ label: host, url: c.link }); }
    return {
      student: { name: o.name || "", grade: o.grade || "", school: pr.school || "", year: pr.year || "", photo: pr.photo || "", motto: pr.motto || "",
        about: pr.about || "", interests: pr.interests || [], strengths: pr.strengths || [], dream: pr.dream || "" },
      grades: a.grades || [], summative: a.summative || [], projects: p.projects || [], awards: p.awards || [], activities: p.activities || [],
      goals: p.goals || [], reflections: p.reflections || [], reviews: a.reviews || [], projectMarks: a.projectMarks || {},
      contacts: { email: c.email || "", phone: c.phone || "", links: links }, updated: p.updated || ""
    };
  };

  /* ---------------- отрисовка ---------------- */
  function ed(act, label, cls) {
    return '<button type="button" class="ed' + (cls ? " " + cls : "") + '" data-act="' + esc(act) + '">' + esc(label) + "</button>";
  }
  function empty() { return '<p class="empty">' + esc(ui("emptyBlock")) + "</p>"; }
  function h2(no, key, actions) {
    return '<h2><span class="no">' + no + "</span><span>" + esc(ui(key)) + "</span>" + (actions ? '<span class="h2-act">' + actions + "</span>" : "") + "</h2>";
  }
  function bar(n, label) {
    n = Math.max(0, Math.min(5, Math.round(Number(n)) || 0));
    var out = "";
    for (var i = 1; i <= 5; i++) out += '<i class="' + (i <= n ? "on" : "") + '"></i>';
    return '<span class="score" role="img" title="' + n + " " + esc(ui("of5")) + '" aria-label="' + esc(label) + " " + n + " " + esc(ui("of5")) + '">' + out + "</span>";
  }
  function translitGrade(g) {
    var m = { "А": "A", "Б": "B", "В": "V", "Г": "G", "Д": "D", "Е": "E", "Ә": "A" };
    return String(g).replace(/[АБВГДЕӘ]/gi, function (c) { var u = m[c.toUpperCase()]; return c === c.toUpperCase() ? u : u.toLowerCase(); });
  }
  function overallAvg(M) {
    var all = [];
    M.grades.forEach(function (g) { (g.q || []).forEach(function (x) { if (typeof x === "number") all.push(x); }); });
    return PF.mean(all);
  }
  function byDateDesc(a, b) { return a.date < b.date ? 1 : -1; }

  function hero(M, C) {
    var s = M.student, name = tx(s.name) || "—";
    var initials = name.split(/\s+/).map(function (w) { return w.charAt(0); }).slice(0, 2).join("");
    var photo = PF.safeImg(s.photo);
    var avatar = photo ? '<img src="' + esc(photo) + '" alt="' + esc(name) + '">' : '<span class="initials">' + esc(initials) + "</span>";
    var avg = overallAvg(M), done = M.goals.filter(function (g) { return g.done; }).length;
    var stats = [[M.projects.length, "st_projects"], [M.awards.length, "st_awards"], [avg == null ? "—" : PF.fmtNum(avg, 1), "st_avg"], [done + "/" + M.goals.length, "st_goals"]]
      .map(function (p) { return '<div class="stat"><b>' + esc(p[0]) + "</b><span>" + esc(ui(p[1])) + "</span></div>"; }).join("");
    var cls = s.grade ? (PF.state.lang === "en" ? "Grade " + translitGrade(s.grade) : s.grade + " " + ui("classWord")) : "";
    var where = [cls, tx(s.school)].filter(Boolean).join(", ");
    var tools = "";
    if (C.owner) tools = '<button type="button" class="btn ' + (PF.state.editing ? "" : "ghost") + '" data-act="toggle-edit">' + esc(ui(PF.state.editing ? "editDone" : "editMode")) + "</button>";
    return '<div class="hero-top"><div class="avatar">' + avatar + "</div><div class=\"hero-text\">" +
      '<p class="kicker">' + esc(ui("portfolioOf")) + (s.year ? " · " + esc(s.year) : "") + "</p><h1>" + esc(name) + "</h1>" +
      (where ? '<p class="where">' + esc(where) + "</p>" : "") +
      (tx(s.motto) ? '<p class="motto">' + esc(tx(s.motto)) + "</p>" : "") + (tools ? '<div class="hero-tools">' + tools + "</div>" : "") +
      '</div></div><div class="stats">' + stats + "</div>" +
      (C.staff && !C.demo ? '<p class="mode-note">' + esc(ui("teacherTools")) + "</p>" : "");
  }

  function about(M, C) {
    var s = M.student;
    var list = function (arr) { return "<ul>" + (arr || []).map(function (x) { return "<li>" + esc(tx(x)) + "</li>"; }).join("") + "</ul>"; };
    var body = tx(s.about) || (s.interests || []).length || (s.strengths || []).length || tx(s.dream)
      ? (tx(s.about) ? '<p class="lead">' + esc(tx(s.about)) + "</p>" : "") +
        '<div class="cols"><div><h3>' + esc(ui("interests")) + "</h3>" + list(s.interests) + "</div><div><h3>" + esc(ui("strengths")) + "</h3>" + list(s.strengths) + "</div></div>" +
        (tx(s.dream) ? '<blockquote class="aim"><span>' + esc(ui("dream")) + "</span>" + esc(tx(s.dream)) + "</blockquote>" : "")
      : empty();
    return h2("02", "nav_about", C.edit ? ed("profile", ui("edit")) : "") + body;
  }

  function gradeClass(v) { return typeof v === "number" ? " g" + Math.round(v) : " none"; }

  function chart(vals) {
    var pts = vals.map(function (v, i) { return { v: v, i: i }; }).filter(function (p) { return p.v != null; });
    if (!pts.length) return "";
    var W = 640, H = 240, L = 44, R = 44, T = 34, B = 40;
    var lo = Math.min.apply(null, pts.map(function (p) { return p.v; })) < 3 ? 2 : 3, hi = 5;
    var x = function (i) { return L + i * (W - L - R) / 3; };
    var y = function (v) { return T + (hi - v) * (H - T - B) / (hi - lo); };
    var grid = "";
    for (var g = lo; g <= hi; g++) {
      grid += '<line class="gl" x1="' + L + '" x2="' + (W - R) + '" y1="' + y(g) + '" y2="' + y(g) + '"/><text class="ax" x="' + (L - 10) + '" y="' + (y(g) + 4) + '" text-anchor="end">' + g + "</text>";
    }
    var labels = [0, 1, 2, 3].map(function (i) { return '<text class="ax" x="' + x(i) + '" y="' + (H - 14) + '" text-anchor="middle">' + esc(ui("q" + (i + 1))) + "</text>"; }).join("");
    var line = pts.map(function (p) { return x(p.i) + "," + y(p.v); }).join(" ");
    var dots = pts.map(function (p) {
      return '<circle class="dot" cx="' + x(p.i) + '" cy="' + y(p.v) + '" r="4.5"/><text class="val" x="' + x(p.i) + '" y="' + (y(p.v) - 12) + '" text-anchor="middle">' + PF.fmtNum(p.v, 1) + "</text>";
    }).join("");
    return '<figure class="chart"><figcaption>' + esc(ui("chartTitle")) + '</figcaption><svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(ui("chartTitle")) + '">' +
      grid + labels + (pts.length > 1 ? '<polyline class="ln" points="' + line + '"/>' : "") + dots + "</svg></figure>";
  }

  function grades(M, C) {
    var acts = C.staff && !C.demo ? ed("grades", ui("editGrades")) + ed("summ-add", ui("addSumm")) : "";
    var html = h2("03", "nav_grades", acts);
    if (!M.grades.length) html += '<p class="empty">' + esc(ui("noGrades")) + "</p>";
    else {
      var rows = M.grades.map(function (g) {
        var yr = PF.mean(g.q || []);
        return "<tr><th scope='row'>" + esc(PF.subj(g.subject)) + "</th>" +
          [0, 1, 2, 3].map(function (i) { var v = (g.q || [])[i]; return '<td class="num' + gradeClass(v) + '">' + (typeof v === "number" ? v : "·") + "</td>"; }).join("") +
          '<td class="num year">' + (yr == null ? "·" : PF.fmtNum(yr, 1)) + "</td></tr>";
      }).join("");
      var qAvg = [0, 1, 2, 3].map(function (i) { return PF.mean(M.grades.map(function (g) { return (g.q || [])[i]; })); });
      var oa = overallAvg(M);
      html += '<div class="table-wrap"><table class="grades"><thead><tr><th>' + esc(ui("subject")) + "</th>" +
        ["q1", "q2", "q3", "q4"].map(function (k) { return '<th class="num">' + esc(ui(k)) + "</th>"; }).join("") + '<th class="num">' + esc(ui("yearCol")) + "</th></tr></thead><tbody>" + rows +
        "</tbody><tfoot><tr><th scope='row'>" + esc(ui("avgRow")) + "</th>" +
        qAvg.map(function (v) { return '<td class="num">' + (v == null ? "·" : PF.fmtNum(v, 1)) + "</td>"; }).join("") +
        '<td class="num year">' + (oa == null ? "·" : PF.fmtNum(oa, 1)) + "</td></tr></tfoot></table></div>" + '<p class="yearnote">' + esc(ui("yearNote")) + "</p>" + chart(qAvg);
    }
    if (window.PF_CONFIG.assessment === "kz" && (M.summative.length || (C.staff && !C.demo))) {
      var sr = M.summative.slice().sort(byDateDesc).map(function (r) {
        var pct = r.max ? Math.round(r.score / r.max * 100) : 0;
        return "<tr><td class='nowrap'>" + esc(PF.fmtShort(r.date)) + "</td><td>" + esc(PF.subj(r.subject)) + "</td>" +
          "<td><span class='tag'>" + esc(ui(r.type === "term" ? "sum_term" : "sum_unit")) + "</span></td><td>" + esc(tx(r.topic)) + "</td>" +
          "<td class='num nowrap'>" + esc(r.score) + " / " + esc(r.max) + " <small>(" + pct + "%)</small></td>" +
          (C.staff && !C.demo ? "<td class='act-cell'>" + ed("summ-edit:" + r.id, ui("edit")) + "</td>" : "") + "</tr>";
      }).join("");
      html += '<h3 class="sub">' + esc(ui("summTitle")) + '</h3><p class="note">' + esc(ui("summNote")) + "</p>" +
        (M.summative.length ? '<div class="table-wrap"><table class="summ"><thead><tr><th>' + esc(ui("date")) + "</th><th>" + esc(ui("subject")) + "</th><th>" + esc(ui("type")) + "</th><th>" + esc(ui("topic")) +
          '</th><th class="num">' + esc(ui("result")) + "</th>" + (C.staff && !C.demo ? "<th></th>" : "") + "</tr></thead><tbody>" + sr + "</tbody></table></div>" : empty());
    }
    return html;
  }

  function projects(M, C) {
    var html = h2("04", "nav_projects", C.edit ? ed("add:projects", ui("add_projects")) : "");
    if (!M.projects.length) return html + empty();
    var ids = [];
    M.projects.forEach(function (p) { if (ids.indexOf(p.subject) < 0) ids.push(p.subject); });
    if (PF.state.filter !== "all" && ids.indexOf(PF.state.filter) < 0) PF.state.filter = "all";
    var f = PF.state.filter;
    html += '<div class="filters">' + ["all"].concat(ids).map(function (id) {
      return '<button type="button" data-f="' + esc(id) + '" class="' + (f === id ? "on" : "") + '">' + esc(id === "all" ? ui("all") : PF.subj(id)) + "</button>";
    }).join("") + "</div>";
    html += '<div class="works">' + M.projects.filter(function (p) { return f === "all" || p.subject === f; }).sort(byDateDesc).map(function (p) {
      var mark = (M.projectMarks || {})[p.id], url = PF.safeUrl(p.link);
      var hist = mark && Array.isArray(mark.history) ? mark.history : [];
      var teacher = mark ? '<div class="tmark"><span>' + esc(ui("teacherAssess")) + "</span>" + bar(mark.score || 0, ui("teacherAssess")) +
        (tx(mark.comment) ? "<em>" + esc(tx(mark.comment)) + "</em>" : "") +
        (hist.length ? '<details class="vers"><summary>' + esc(ui("prevMarks")) + " (" + hist.length + ")</summary>" + hist.slice().reverse().map(function (h) {
          return '<div class="ver"><time>' + esc(PF.fmtShort(h.date)) + "</time> <b>" + esc(h.score) + " " + esc(ui("of5")) + "</b>" + (tx(h.comment) ? "<p>" + esc(tx(h.comment)) + "</p>" : "") + "</div>";
        }).join("") + "</details>" : "") + "</div>" : "";
      var goal = mark && tx(mark.goal) ? '<p class="tgoal"><b>' + esc(ui("learnGoal")) + ":</b> " + esc(tx(mark.goal)) + "</p>" : "";
      var vers = Array.isArray(p.versions) ? p.versions : [];
      var versHtml = vers.length ? '<details class="vers"><summary>' + esc(ui("versions")) + " (" + vers.length + ")</summary>" + vers.slice().reverse().map(function (x) {
        return '<div class="ver"><time>' + esc(PF.fmtShort(x.date)) + "</time> <b>" + esc(tx(x.title)) + "</b> · " + esc(ui("selfAssess")) + " " + esc(x.self) + "/5<p>" + esc(tx(x.text)) + "</p></div>";
      }).join("") + "</details>" : "";
      var tact = C.staff && !C.demo ? '<div class="tact">' + ed("mark:" + p.id, ui(mark ? "editMark" : "rate")) + "</div>" : "";
      return '<article class="work"><time class="when">' + esc(PF.fmtShort(p.date)) + '</time><div class="what"><p class="meta">' + esc(PF.subj(p.subject)) + "</p><h3>" + esc(tx(p.title)) + "</h3><p>" + esc(tx(p.text)) + "</p>" + goal +
        (url ? '<a class="more" href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(ui("open")) + " →</a>" : "") +
        (C.edit ? " " + ed("edit:projects:" + p.id, ui("edit")) : "") + versHtml + "</div>" +
        '<div class="self"><span>' + esc(ui("selfAssess")) + "</span>" + bar(p.self || 0, ui("selfAssess")) + teacher + tact + "</div></article>";
    }).join("") + "</div>";
    return html;
  }

  function awards(M, C) {
    var html = h2("05", "nav_awards", C.edit ? ed("add:awards", ui("add_awards")) : "");
    if (!M.awards.length) return html + empty();
    return html + '<ol class="timeline">' + M.awards.slice().sort(byDateDesc).map(function (a) {
      return "<li><div class=\"yr\">" + esc(String(a.date).slice(0, 4)) + "<small>" + esc(PF.fmtShort(a.date).slice(0, 5)) + "</small></div><div><h3>" + esc(tx(a.title)) + "</h3>" +
        '<p class="meta">' + (tx(a.place) ? "<b>" + esc(tx(a.place)) + "</b> · " : "") + esc(ui("lvl_" + a.level)) + (tx(a.org) ? " · " + esc(tx(a.org)) : "") + "</p>" +
        (C.edit ? ed("edit:awards:" + a.id, ui("edit")) : "") + "</div></li>";
    }).join("") + "</ol>";
  }

  function activities(M, C) {
    var html = h2("06", "nav_activities", C.edit ? ed("add:activities", ui("add_activities")) : "");
    if (!M.activities.length) return html + empty();
    return html + '<div class="acts">' + M.activities.map(function (a) {
      return '<div class="act"><div class="per">' + esc(a.period) + "</div><div><h3>" + esc(tx(a.title)) + '</h3><p class="meta">' + esc(tx(a.role)) + "</p><p>" + esc(tx(a.text)) + "</p>" +
        (C.edit ? ed("edit:activities:" + a.id, ui("edit")) : "") + "</div></div>";
    }).join("") + "</div>";
  }

  function reflection(M, C) {
    var done = M.goals.filter(function (g) { return g.done; }).length;
    var html = h2("07", "nav_reflection", C.edit ? ed("add:goals", ui("add_goals")) + ed("add:reflections", ui("add_reflections")) : "");
    html += "<h3>" + esc(ui("goals")) + " <small>" + done + " / " + M.goals.length + " " + esc(ui("goalsDone")) + "</small></h3>";
    html += M.goals.length ? '<ul class="goals">' + M.goals.map(function (g) {
      return '<li class="' + (g.done ? "done" : "") + '"><span class="box" aria-hidden="true"></span><div><span>' + esc(tx(g.text)) + "</span><em>" + esc(tx(g.period)) + "</em></div>" +
        (C.edit ? ed("edit:goals:" + g.id, ui("edit")) : "") + "</li>";
    }).join("") + "</ul>" : empty();
    if (M.reflections.length) {
      html += "<h3>" + esc(ui("diary")) + "</h3>" + M.reflections.slice().sort(byDateDesc).map(function (r) {
        return '<article class="note-entry"><time>' + esc(PF.fmtDate(r.date)) + "</time><h4>" + esc(tx(r.title)) + "</h4><p>" + esc(tx(r.text)) + "</p>" +
          (C.edit ? ed("edit:reflections:" + r.id, ui("edit")) : "") + "</article>";
      }).join("");
    }
    return html;
  }

  function reviews(M, C) {
    var html = h2("08", "nav_reviews", C.staff && !C.demo ? ed("review-add", ui("addReview")) : "");
    if (!M.reviews.length) return html + empty();
    var me = PF.session && PF.session.auth ? PF.session.auth.uid : "", admin = PF.session && PF.session.profile && PF.session.profile.role === "admin";
    return html + M.reviews.map(function (r) {
      var role = r.roleKey ? ui("role_" + r.roleKey) : tx(r.role);
      var mine = C.staff && !C.demo && (r.uid === me || admin);
      return '<blockquote class="quote"><p>' + esc(tx(r.text)) + "</p><footer><b>" + esc(tx(r.author)) + "</b>" + (role ? ", " + esc(role) : "") +
        (r.date ? " · " + esc(PF.fmtShort(r.date)) : "") + (mine ? " " + ed("review-edit:" + r.id, ui("edit")) : "") + "</footer></blockquote>";
    }).join("");
  }

  function contacts(M, C) {
    var c = M.contacts || {}, rows = [];
    if (c.email) rows.push(["E-mail", '<a href="mailto:' + esc(c.email) + '">' + esc(c.email) + "</a>"]);
    if (c.phone) rows.push(["Tel.", '<a href="tel:' + esc(String(c.phone).replace(/[^+\d]/g, "")) + '">' + esc(c.phone) + "</a>"]);
    (c.links || []).forEach(function (l) { var u = PF.safeUrl(l.url); if (u) rows.push([l.label, '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(u) + "</a>"]); });
    return h2("09", "nav_contacts", C.edit ? ed("contacts", ui("edit")) : "") +
      (rows.length ? '<dl class="contact">' + rows.map(function (r) { return "<dt>" + esc(r[0]) + "</dt><dd>" + r[1] + "</dd>"; }).join("") + "</dl>" : empty());
  }

  PF.renderPortfolio = function (M, C) {
    var parts = { home: hero, about: about, grades: grades, projects: projects, awards: awards, activities: activities, reflection: reflection, reviews: reviews, contacts: contacts };
    var html = PF.SECTIONS.map(function (id) {
      return '<section id="' + id + '"' + (id === "home" ? ' class="hero"' : "") + ">" + parts[id](M, C) + "</section>";
    }).join("");
    html += '<footer id="foot">' + (M.demo ? "<p><b>" + esc(ui("demoNote")) + "</b></p>" : "") +
      (M.updated ? "<p>" + esc(ui("updated")) + ": " + esc(PF.fmtDate(M.updated)) + ".</p>" : "") + "</footer>";
    return html;
  };

  /* ---------------- редакторы ---------------- */
  function today() { var d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function subjectOptions() {
    return Object.keys(window.PF_CONFIG.subjects).map(function (id) { return { v: id, l: PF.subj(id) }; });
  }
  function levelOptions() {
    return ["school", "city", "region", "republic", "intl"].map(function (k) { return { v: k, l: ui("lvl_" + k) }; });
  }

  var SCHEMAS = {
    projects: { title: "f_project", fields: function () { return [
      { name: "subject", label: ui("subject"), type: "select", options: subjectOptions(), required: true },
      { name: "date", label: ui("date"), type: "date", required: true },
      { name: "title", label: ui("f_title"), required: true },
      { name: "text", label: ui("f_text"), type: "textarea", required: true },
      { name: "link", label: ui("f_link"), type: "url", placeholder: "https://", hint: ui("f_linkHint") },
      { name: "self", label: ui("f_self"), type: "number", min: 1, max: 5, step: 1, required: true }]; },
      defaults: function () { return { subject: "inf", date: today(), self: 4 }; } },
    awards: { title: "f_award", fields: function () { return [
      { name: "date", label: ui("date"), type: "date", required: true },
      { name: "title", label: ui("f_title"), required: true },
      { name: "level", label: ui("f_level"), type: "select", options: levelOptions(), required: true },
      { name: "place", label: ui("f_place") },
      { name: "org", label: ui("f_org") }]; },
      defaults: function () { return { date: today(), level: "school" }; } },
    activities: { title: "f_activity", fields: function () { return [
      { name: "title", label: ui("f_title"), required: true },
      { name: "role", label: ui("f_role") },
      { name: "period", label: ui("f_period"), placeholder: "2025 — 2026" },
      { name: "text", label: ui("f_text"), type: "textarea" }]; }, defaults: function () { return {}; } },
    goals: { title: "f_goal", fields: function () { return [
      { name: "text", label: ui("f_goal"), type: "textarea", rows: 3, required: true },
      { name: "period", label: ui("f_period"), placeholder: ui("q1") },
      { name: "done", label: ui("f_done"), type: "checkbox" }]; }, defaults: function () { return { done: false }; } },
    reflections: { title: "f_reflection", fields: function () { return [
      { name: "date", label: ui("date"), type: "date", required: true },
      { name: "title", label: ui("f_title"), required: true },
      { name: "text", label: ui("f_text"), type: "textarea", rows: 6, required: true }]; }, defaults: function () { return { date: today() }; } }
  };

  function lines(s) { return String(s || "").split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean); }

  /* сохранение + перерисовка */
  function savePortfolio() {
    var cur = PF.cur;
    cur.portfolio.updated = new Date().toISOString();
    return PF.store.savePortfolio(cur.uid, cur.portfolio).then(function () { PF.toast(ui("saved")); PF.rerender(); });
  }
  function saveAssess() {
    var cur = PF.cur;
    return PF.store.saveAssess(cur.uid, cur.assess).then(function () { PF.toast(ui("saved")); PF.rerender(); });
  }

  function listEditor(kind, id) {
    var cur = PF.cur, sc = SCHEMAS[kind], list = cur.portfolio[kind] = cur.portfolio[kind] || [];
    var item = id ? list.filter(function (x) { return x.id === id; })[0] : null;
    PF.openForm({
      title: ui(sc.title), fields: sc.fields(), values: item || sc.defaults(),
      onSubmit: function (v) {
        if (v.link != null) v.link = PF.safeUrl(v.link);
        if (item) {
          if (kind === "projects" && (item.title !== v.title || item.text !== v.text || (item.link || "") !== (v.link || "") || item.self !== v.self)) {
            item.versions = (Array.isArray(item.versions) ? item.versions : []).concat([{ date: today(), title: item.title, text: item.text, link: item.link || "", self: item.self }]).slice(-10);
          }
          Object.assign(item, v);
        } else { v.id = PF.uid(); list.push(v); }
        return savePortfolio();
      },
      onDelete: item ? function () { cur.portfolio[kind] = list.filter(function (x) { return x.id !== id; }); return savePortfolio(); } : null
    });
  }

  function profileEditor() {
    var cur = PF.cur, pr = cur.portfolio.profile = cur.portfolio.profile || {};
    PF.openForm({
      title: ui("f_profile"), wide: true,
      fields: [
        { name: "photo", label: ui("f_photo"), type: "photo" },
        { name: "name", label: ui("fullName"), required: true },
        { name: "grade", label: ui("classLabel"), hint: ui("classHint") },
        { name: "school", label: ui("f_school") },
        { name: "year", label: ui("f_year"), placeholder: "2026–2027" },
        { name: "motto", label: ui("f_motto") },
        { name: "about", label: ui("f_about"), type: "textarea", rows: 5 },
        { name: "interests", label: ui("f_interests"), type: "textarea", rows: 4 },
        { name: "strengths", label: ui("f_strengths"), type: "textarea", rows: 4 },
        { name: "dream", label: ui("f_dream"), type: "textarea", rows: 3 }],
      values: { photo: pr.photo, name: cur.owner.name, grade: cur.owner.grade, school: pr.school, year: pr.year, motto: pr.motto, about: pr.about,
        interests: (pr.interests || []).join("\n"), strengths: (pr.strengths || []).join("\n"), dream: pr.dream },
      onSubmit: function (v) {
        Object.assign(pr, { photo: v.photo, school: v.school, year: v.year, motto: v.motto, about: v.about, interests: lines(v.interests), strengths: lines(v.strengths), dream: v.dream });
        return PF.store.updateUser(cur.uid, { name: v.name, grade: v.grade }).then(function () {
          cur.owner.name = v.name; cur.owner.grade = v.grade;
          if (PF.session && PF.session.profile && PF.session.profile.uid === cur.uid) { PF.session.profile.name = v.name; PF.session.profile.grade = v.grade; PF.renderChrome(); }
          return savePortfolio();
        });
      }
    });
  }

  function contactsEditor() {
    var cur = PF.cur, c = cur.portfolio.contacts = cur.portfolio.contacts || {};
    PF.openForm({
      title: ui("f_contacts"),
      fields: [{ name: "email", label: ui("email"), type: "email" }, { name: "phone", label: ui("f_phone"), type: "tel" }, { name: "link", label: ui("f_contactLink"), type: "url", placeholder: "https://" }],
      values: c,
      onSubmit: function (v) { cur.portfolio.contacts = { email: v.email, phone: v.phone, link: PF.safeUrl(v.link) }; return savePortfolio(); }
    });
  }

  function gradesEditor() {
    var cur = PF.cur, a = cur.assess;
    var ids = Object.keys(window.PF_CONFIG.subjects);
    (a.grades || []).forEach(function (g) { if (ids.indexOf(g.subject) < 0) ids.push(g.subject); });
    var rows = ids.map(function (id) {
      var g = (a.grades || []).filter(function (x) { return x.subject === id; })[0], q = g ? g.q : [];
      return "<tr><th scope='row'>" + esc(PF.subj(id)) + "</th>" + [0, 1, 2, 3].map(function (i) {
        var v = typeof q[i] === "number" ? q[i] : "";
        return '<td><input type="number" min="2" max="5" step="1" data-s="' + esc(id) + '" data-q="' + i + '" value="' + v + '" aria-label="' + esc(PF.subj(id) + ", " + ui("q" + (i + 1))) + '"></td>';
      }).join("") + "</tr>";
    }).join("");
    PF.openDialog('<form class="dform wide" method="dialog"><h3>' + esc(ui("f_grades")) + '</h3><p class="dmsg">' + esc(ui("f_gradesHint")) + '</p><div class="table-wrap"><table class="gedit"><thead><tr><th>' +
      esc(ui("subject")) + "</th>" + ["q1", "q2", "q3", "q4"].map(function (k) { return "<th>" + esc(ui(k)) + "</th>"; }).join("") + "</tr></thead><tbody>" + rows +
      '</tbody></table></div><p class="derr" id="derr"></p><div class="dbtns"><button type="submit" class="btn">' + esc(ui("save")) + '</button><button type="button" class="btn ghost" data-close>' + esc(ui("cancel")) + "</button></div></form>",
      function (dlg, close) {
        dlg.querySelector("form").onsubmit = function (e) {
          e.preventDefault();
          var map = {};
          dlg.querySelectorAll("input[data-s]").forEach(function (inp) {
            var s = inp.getAttribute("data-s"), i = +inp.getAttribute("data-q"), v = inp.value === "" ? null : Math.round(Number(inp.value));
            if (v !== null && (isNaN(v) || v < 2 || v > 5)) v = null;
            (map[s] = map[s] || [null, null, null, null])[i] = v;
          });
          a.grades = Object.keys(map).filter(function (s) { return map[s].some(function (v) { return v !== null; }); }).map(function (s) { return { subject: s, q: map[s] }; });
          saveAssess().then(close).catch(function (err) { PF.$("derr").textContent = PF.errText(err); });
        };
      });
  }

  function summEditor(id) {
    var cur = PF.cur, a = cur.assess, list = a.summative = a.summative || [];
    var item = id ? list.filter(function (x) { return x.id === id; })[0] : null;
    PF.openForm({
      title: ui("f_summ"),
      fields: [
        { name: "date", label: ui("date"), type: "date", required: true },
        { name: "subject", label: ui("subject"), type: "select", options: subjectOptions(), required: true },
        { name: "type", label: ui("type"), type: "select", options: [{ v: "unit", l: ui("sum_unit") }, { v: "term", l: ui("sum_term") }], required: true },
        { name: "topic", label: ui("topic"), required: true },
        { name: "score", label: ui("score"), type: "number", min: 0, step: 1, required: true },
        { name: "max", label: ui("maxScore"), type: "number", min: 1, step: 1, required: true }],
      values: item || { date: today(), subject: "inf", type: "unit" },
      onSubmit: function (v) {
        if (v.score > v.max) { PF.$("derr").textContent = ui("score") + " > " + ui("maxScore"); return false; }
        if (item) Object.assign(item, v); else { v.id = PF.uid(); list.push(v); }
        return saveAssess();
      },
      onDelete: item ? function () { a.summative = list.filter(function (x) { return x.id !== id; }); return saveAssess(); } : null
    });
  }

  function reviewEditor(id) {
    var cur = PF.cur, a = cur.assess, list = a.reviews = a.reviews || [];
    var item = id ? list.filter(function (x) { return x.id === id; })[0] : null;
    PF.openForm({
      title: ui("f_review"), fields: [{ name: "text", label: ui("f_reviewText"), type: "textarea", rows: 5, required: true }],
      values: item || {},
      onSubmit: function (v) {
        if (item) item.text = v.text;
        else list.push({ id: PF.uid(), uid: PF.session.auth.uid, date: today(), author: PF.session.profile.name, roleKey: PF.session.profile.role === "admin" ? "admin" : "teacher", text: v.text });
        return saveAssess();
      },
      onDelete: item ? function () { a.reviews = list.filter(function (x) { return x.id !== id; }); return saveAssess(); } : null
    });
  }

  function markEditor(pid) {
    var cur = PF.cur, a = cur.assess, marks = a.projectMarks = a.projectMarks || {}, m = marks[pid];
    var p = cur.portfolio.projects.filter(function (x) { return x.id === pid; })[0];
    PF.openForm({
      title: ui("f_mark") + (p ? ": " + p.title : ""),
      fields: [{ name: "score", label: ui("f_markScore"), type: "number", min: 0, max: 5, step: 1, required: true },
        { name: "goal", label: ui("f_markGoal"), type: "textarea", rows: 2, hint: ui("f_markGoalHint") },
        { name: "comment", label: ui("f_markComment"), type: "textarea", rows: 3 }],
      values: m ? { score: m.score, comment: m.comment, goal: m.goal } : { score: 4 },
      onSubmit: function (v) {
        var rec = { score: Math.max(0, Math.min(5, v.score)), comment: v.comment, goal: v.goal, uid: PF.session.auth.uid, date: today() };
        var old = m && Array.isArray(m.history) ? m.history : [];
        if (m) rec.history = old.concat([{ score: m.score, comment: m.comment, date: m.date || "" }]).slice(-10);
        marks[pid] = rec; return saveAssess();
      },
      onDelete: m ? function () { delete marks[pid]; return saveAssess(); } : null
    });
  }

  /* точка входа для всех кнопок data-act */
  PF.handleAct = function (act) {
    var cur = PF.cur; if (!cur || cur.demo) return;
    var p = act.split(":"), k = p[0];
    if (k === "toggle-edit") { PF.state.editing = !PF.state.editing; PF.rerender(); return; }
    if (cur.owner_can_edit && (k === "add" || k === "edit")) return listEditor(p[1], k === "edit" ? p[2] : null);
    if (cur.owner_can_edit && k === "profile") return profileEditor();
    if (cur.owner_can_edit && k === "contacts") return contactsEditor();
    if (cur.can_grade) {
      if (k === "grades") return gradesEditor();
      if (k === "summ-add") return summEditor(null);
      if (k === "summ-edit") return summEditor(p[1]);
      if (k === "review-add") return reviewEditor(null);
      if (k === "review-edit") return reviewEditor(p[1]);
      if (k === "mark") return markEditor(p[1]);
    }
  };
})();
