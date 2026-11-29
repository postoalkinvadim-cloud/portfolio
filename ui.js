/* Общие помощники: тексты, форматы, уведомления, диалоговые формы. */
(function () {
  "use strict";
  var PF = window.PF = window.PF || {};
  var U = window.I18N;
  PF.state = { lang: "ru", theme: "light", editing: false };

  PF.ui = function (k) { var l = U[PF.state.lang]; return (l && l[k]) || U.ru[k] || k; };
  PF.tx = function (v) {
    if (v == null) return "";
    if (typeof v === "object") return v[PF.state.lang] || v.ru || "";
    return String(v);
  };
  PF.esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  PF.$ = function (id) { return document.getElementById(id); };
  PF.pad = function (n) { return n < 10 ? "0" + n : "" + n; };
  PF.uid = function () { return Math.random().toString(36).slice(2, 9); };
  PF.fmtNum = function (n, d) { return n.toFixed(d).replace(".", PF.state.lang === "en" ? "." : ","); };
  PF.safeUrl = function (u) { u = String(u || "").trim(); return /^https?:\/\//i.test(u) || /^works\/[\w.-]+\.html$/.test(u) ? u : ""; };
  PF.safeImg = function (u) { u = String(u || ""); return /^(data:image\/(jpeg|png|webp);base64,|https:\/\/)/i.test(u) ? u : ""; };

  var MONTHS = {
    ru: ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"],
    en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
  };
  PF.fmtDate = function (iso) {
    var p = String(iso || "").split("T")[0].split("-");
    if (p.length < 3) return iso || "";
    var d = +p[2], m = MONTHS[PF.state.lang][+p[1] - 1];
    return PF.state.lang === "en" ? m + " " + d + ", " + p[0] : d + " " + m + " " + p[0];
  };
  PF.fmtShort = function (iso) {
    var p = String(iso || "").split("T")[0].split("-");
    return p.length < 3 ? (iso || "") : PF.pad(+p[2]) + "." + PF.pad(+p[1]) + "." + p[0];
  };
  PF.mean = function (arr) {
    var v = arr.filter(function (x) { return typeof x === "number" && !isNaN(x); });
    return v.length ? v.reduce(function (a, b) { return a + b; }, 0) / v.length : null;
  };
  PF.subj = function (id) {
    var s = (window.PF_CONFIG.subjects || {})[id];
    return s ? PF.tx(s) : (id || "");
  };

  /* ---------- уведомление ---------- */
  var toastTimer;
  PF.toast = function (msg, isErr) {
    var t = PF.$("toast");
    t.textContent = msg; t.className = "toast show" + (isErr ? " err" : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.className = "toast"; }, 2800);
  };

  /* ---------- диалог ---------- */
  PF.openDialog = function (html, onReady) {
    var dlg = PF.$("dlg");
    dlg.innerHTML = html;
    if (!dlg.open) dlg.showModal();
    var close = function () { if (dlg.open) dlg.close(); };
    dlg.onclick = function (e) { if (e.target === dlg) close(); };
    var c = dlg.querySelector("[data-close]");
    if (c) c.onclick = close;
    if (onReady) onReady(dlg, close);
    return close;
  };

  PF.confirmBox = function (msg) {
    return new Promise(function (resolve) {
      var done = false;
      PF.openDialog(
        '<form class="dform" method="dialog"><p class="dmsg">' + PF.esc(msg) + '</p><div class="dbtns">' +
        '<button type="button" class="btn danger" data-yes>' + PF.esc(PF.ui("yes")) + '</button>' +
        '<button type="button" class="btn ghost" data-close>' + PF.esc(PF.ui("no")) + "</button></div></form>",
        function (dlg, close) {
          dlg.querySelector("[data-yes]").onclick = function () { done = true; close(); resolve(true); };
          dlg.onclose = function () { if (!done) resolve(false); };
        });
    });
  };

  function resizePhoto(file) {
    return new Promise(function (resolve, reject) {
      var r = new FileReader();
      r.onerror = reject;
      r.onload = function () {
        var img = new Image();
        img.onerror = reject;
        img.onload = function () {
          var max = 360, k = Math.min(1, max / Math.max(img.width, img.height));
          var c = document.createElement("canvas");
          c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL("image/jpeg", 0.82));
        };
        img.src = r.result;
      };
      r.readAsDataURL(file);
    });
  }

  function fieldHtml(f, v) {
    var id = "f_" + f.name, req = f.required ? " required" : "", label = PF.esc(f.label);
    v = v == null ? "" : v;
    var hint = f.hint ? '<small>' + PF.esc(f.hint) + "</small>" : "";
    if (f.type === "textarea") return '<label class="f"><span>' + label + '</span><textarea name="' + f.name + '" rows="' + (f.rows || 4) + '"' + req + ">" + PF.esc(v) + "</textarea>" + hint + "</label>";
    if (f.type === "select") {
      return '<label class="f"><span>' + label + '</span><select name="' + f.name + '"' + req + ">" +
        f.options.map(function (o) { return '<option value="' + PF.esc(o.v) + '"' + (String(o.v) === String(v) ? " selected" : "") + ">" + PF.esc(o.l) + "</option>"; }).join("") + "</select>" + hint + "</label>";
    }
    if (f.type === "checkbox") return '<label class="f chk"><input type="checkbox" name="' + f.name + '"' + (v ? " checked" : "") + "><span>" + label + "</span></label>";
    if (f.type === "photo") {
      var img = PF.safeImg(v);
      return '<div class="f"><span>' + label + '</span><div class="photo-row"><div class="photo-prev" id="prev_' + f.name + '">' + (img ? '<img src="' + PF.esc(img) + '" alt="">' : "") + "</div>" +
        '<div><input type="file" accept="image/*" data-photo="' + f.name + '"><button type="button" class="link" data-photo-clear="' + f.name + '">' + PF.esc(PF.ui("f_photoRemove")) + "</button></div></div>" +
        '<input type="hidden" name="' + f.name + '" value="' + PF.esc(img) + '"></div>';
    }
    var attrs = "";
    if (f.min != null) attrs += ' min="' + f.min + '"';
    if (f.max != null) attrs += ' max="' + f.max + '"';
    if (f.step != null) attrs += ' step="' + f.step + '"';
    if (f.placeholder) attrs += ' placeholder="' + PF.esc(f.placeholder) + '"';
    if (f.minlength) attrs += ' minlength="' + f.minlength + '"';
    if (f.autocomplete) attrs += ' autocomplete="' + f.autocomplete + '"';
    return '<label class="f"><span>' + label + '</span><input id="' + id + '" type="' + (f.type || "text") + '" name="' + f.name + '" value="' + PF.esc(v) + '"' + attrs + req + ">" + hint + "</label>";
  }

  /* opts: {title, fields, values, onSubmit(values), onDelete(), wide} */
  PF.openForm = function (opts) {
    var vals = opts.values || {};
    var html = '<form class="dform' + (opts.wide ? " wide" : "") + '" method="dialog" novalidate>' +
      '<h3>' + PF.esc(opts.title) + "</h3>" +
      (opts.intro ? '<p class="dmsg">' + PF.esc(opts.intro) + "</p>" : "") +
      opts.fields.map(function (f) { return fieldHtml(f, vals[f.name]); }).join("") +
      '<p class="derr" id="derr"></p>' +
      '<div class="dbtns"><button type="submit" class="btn">' + PF.esc(PF.ui("save")) + "</button>" +
      '<button type="button" class="btn ghost" data-close>' + PF.esc(PF.ui("cancel")) + "</button>" +
      (opts.onDelete ? '<button type="button" class="btn danger right" data-del>' + PF.esc(PF.ui("del")) + "</button>" : "") +
      "</div></form>";

    PF.openDialog(html, function (dlg, close) {
      var form = dlg.querySelector("form");
      form.querySelectorAll("[data-photo]").forEach(function (inp) {
        inp.onchange = function () {
          var name = inp.getAttribute("data-photo");
          if (!inp.files[0]) return;
          resizePhoto(inp.files[0]).then(function (url) {
            form.elements[name].value = url;
            PF.$("prev_" + name).innerHTML = '<img src="' + url + '" alt="">';
          }).catch(function () { PF.$("derr").textContent = PF.ui("error"); });
        };
      });
      form.querySelectorAll("[data-photo-clear]").forEach(function (b) {
        b.onclick = function () {
          var name = b.getAttribute("data-photo-clear");
          form.elements[name].value = ""; PF.$("prev_" + name).innerHTML = "";
        };
      });
      if (opts.onDelete) {
        dlg.querySelector("[data-del]").onclick = function () {
          PF.confirmBox(PF.ui("confirmDelete")).then(function (ok) {
            if (!ok) return;
            Promise.resolve(opts.onDelete()).then(function () { close(); }).catch(function (e) { PF.toast(PF.errText(e), true); });
          });
        };
      }
      form.onsubmit = function (e) {
        e.preventDefault();
        var out = {}, bad = false;
        opts.fields.forEach(function (f) {
          var el = form.elements[f.name];
          if (!el) return;
          var v = f.type === "checkbox" ? el.checked : el.value.trim();
          if (f.type === "number") v = v === "" ? null : Number(v);
          if (f.required && (v === "" || v === null)) bad = true;
          out[f.name] = v;
        });
        if (bad || !form.checkValidity()) { PF.$("derr").textContent = PF.ui("err_fill"); form.reportValidity && form.reportValidity(); return; }
        var btn = form.querySelector('button[type="submit"]'); btn.disabled = true;
        Promise.resolve(opts.onSubmit(out)).then(function (r) {
          if (r !== false) close();
          btn.disabled = false;
        }).catch(function (err) { btn.disabled = false; PF.$("derr").textContent = PF.errText(err); });
      };
      var first = form.querySelector("input:not([type=hidden]):not([type=file]),textarea,select");
      if (first) first.focus();
    });
  };

  PF.errText = function (e) {
    var c = e && (e.code || e.message) || "";
    if (/email-already|exists/.test(c)) return PF.ui("err_exists");
    if (/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c)) return PF.ui("err_invalid");
    if (/weak-password/.test(c)) return PF.ui("err_pass");
    if (/invalid-email/.test(c)) return PF.ui("err_email");
    if (/google-local/.test(c)) return PF.ui("err_google_local");
    if (/popup-closed|cancelled-popup/.test(c)) return "";
    if (/permission|insufficient/.test(c)) return PF.ui("err_perm");
    if (/network|unavailable/.test(c)) return PF.ui("err_net");
    return PF.ui("error") + (c ? ": " + c : "");
  };
})();
