/* Слой данных. Приложение обращается только к PF.store, а за ним стоит один из двух режимов:
   - firebase: настоящие аккаунты (Firebase Authentication) и общая база (Cloud Firestore);
   - local: всё хранится в браузере, нужен для проверки и показа без настройки сервера. */
(function () {
  "use strict";
  var PF = window.PF = window.PF || {};

  function isConfigured(c) {
    return !!(c && c.apiKey && c.projectId && !/ВСТАВЬТЕ|ВАШ-ПРОЕКТ|YOUR_/i.test(c.apiKey + c.projectId));
  }
  function clean(o) { return JSON.parse(JSON.stringify(o)); }
  function authError(code) { var e = new Error(code); e.code = code; return e; }

  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement("script");
      s.src = src; s.onload = res; s.onerror = function () { rej(new Error("script-load-failed")); };
      document.head.appendChild(s);
    });
  }

  /* ================= Firebase ================= */
  function firebaseStore(cfg) {
    return loadScript("firebase-bundle.js").then(function () {
      var F = window.FB;
      var app = F.initializeApp(cfg);
      var auth = F.getAuth(app);
      var fs = F.getFirestore(app);
      var au = function (u) { return u ? { uid: u.uid, email: u.email, displayName: u.displayName || "" } : null; };
      var one = function (col, uid) {
        return F.getDoc(F.doc(fs, col, uid)).then(function (s) { return s.exists() ? s.data() : null; });
      };
      return {
        mode: "firebase",
        onAuth: function (cb) { F.onAuthStateChanged(auth, function (u) { cb(au(u)); }); },
        signUp: function (email, pw) { return F.createUserWithEmailAndPassword(auth, email, pw).then(function (c) { return au(c.user); }); },
        signIn: function (email, pw) { return F.signInWithEmailAndPassword(auth, email, pw).then(function (c) { return au(c.user); }); },
        signInGoogle: function () { return F.signInWithPopup(auth, new F.GoogleAuthProvider()).then(function (c) { return au(c.user); }); },
        signOut: function () { return F.signOut(auth); },
        resetPassword: function (email) { return F.sendPasswordResetEmail(auth, email); },
        getUser: function (uid) { return one("users", uid).then(function (d) { return d ? Object.assign({ uid: uid }, d) : null; }); },
        createUser: function (uid, p) { return F.setDoc(F.doc(fs, "users", uid), clean(p)); },
        updateUser: function (uid, patch) { return F.updateDoc(F.doc(fs, "users", uid), clean(patch)); },
        listUsers: function (role) {
          return F.getDocs(F.query(F.collection(fs, "users"), F.where("role", "==", role))).then(function (s) {
            return s.docs.map(function (d) { return Object.assign({ uid: d.id }, d.data()); });
          });
        },
        getPortfolio: function (uid) { return one("portfolios", uid); },
        savePortfolio: function (uid, o) { return F.setDoc(F.doc(fs, "portfolios", uid), clean(o)); },
        getAssess: function (uid) { return one("assessments", uid); },
        saveAssess: function (uid, o) { return F.setDoc(F.doc(fs, "assessments", uid), clean(o)); }
      };
    });
  }

  /* ================= Локальный режим ================= */
  function hash(str) {
    if (window.crypto && crypto.subtle && window.TextEncoder) {
      return crypto.subtle.digest("SHA-256", new TextEncoder().encode("pf:" + str)).then(function (b) {
        return Array.prototype.map.call(new Uint8Array(b), function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
      });
    }
    var h = 5381; for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
    return Promise.resolve("d" + h);
  }

  /* L-объект {ru,en} → русская строка (для заполнения тестовых аккаунтов) */
  function flat(v) {
    if (Array.isArray(v)) return v.map(flat);
    if (v && typeof v === "object") {
      var k = Object.keys(v);
      if (typeof v.ru === "string" && k.every(function (x) { return x === "ru" || x === "en"; })) return v.ru;
      var o = {}; k.forEach(function (x) { o[x] = flat(v[x]); }); return o;
    }
    return v;
  }

  function seedPortfolio() {
    var d = flat(window.PF_DEMO), s = d.student;
    return {
      profile: { school: s.school, year: s.year, photo: "", motto: s.motto, about: s.about, interests: s.interests, strengths: s.strengths, dream: s.dream },
      projects: d.projects, awards: d.awards, activities: d.activities, goals: d.goals, reflections: d.reflections,
      contacts: { email: d.contacts.email, phone: "", link: d.contacts.links[0] ? d.contacts.links[0].url : "" },
      updated: new Date().toISOString()
    };
  }
  function seedAssess() {
    var d = flat(window.PF_DEMO);
    return { grades: d.grades, summative: d.summative, reviews: d.reviews, projectMarks: d.projectMarks };
  }

  function localStore() {
    var KEY = "pf_local_v1", db = null, listeners = [];
    try { var raw = localStorage.getItem(KEY); if (raw) db = JSON.parse(raw); } catch (e) { db = null; }
    var seeded = Promise.resolve();
    if (!db) {
      db = { users: {}, portfolios: {}, assess: {}, session: null };
      seeded = Promise.all([hash("demo123"), hash("demo123"), hash("demo123")]).then(function (h) {
        var now = new Date().toISOString();
        db.users.u_admin = { email: "admin@demo.kz", pw: h[0], name: "Администратор", role: "admin", approved: true, grade: "", createdAt: now };
        db.users.u_teacher = { email: "teacher@demo.kz", pw: h[1], name: "Айгерим Сериковна", role: "teacher", approved: true, grade: "", createdAt: now };
        db.users.u_student = { email: "student@demo.kz", pw: h[2], name: "Динара Нурланова", role: "student", approved: true, grade: "8 Б", createdAt: now };
        db.portfolios.u_student = seedPortfolio();
        db.assess.u_student = seedAssess();
        persist();
      });
    }
    function persist() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* без сохранения: данные живут до закрытия вкладки */ } }
    function publicUser(uid) { var u = Object.assign({}, db.users[uid]); delete u.pw; u.uid = uid; return u; }
    function current() { return db.session && db.users[db.session] ? { uid: db.session, email: db.users[db.session].email, displayName: db.users[db.session].name } : null; }
    function emit() { var c = current(); listeners.forEach(function (cb) { cb(c); }); }
    function find(email) {
      email = String(email).trim().toLowerCase();
      return Object.keys(db.users).filter(function (id) { return db.users[id].email === email; })[0];
    }
    var ready = function (fn) { return seeded.then(fn); };

    return {
      mode: "local",
      onAuth: function (cb) { listeners.push(cb); seeded.then(function () { cb(current()); }); },
      signUp: function (email, pw) {
        return ready(function () {
          email = String(email).trim().toLowerCase();
          if (!/^\S+@\S+\.\S+$/.test(email)) throw authError("auth/invalid-email");
          if (pw.length < 6) throw authError("auth/weak-password");
          if (find(email)) throw authError("auth/email-already-in-use");
          return hash(pw).then(function (h) {
            var uid = "u_" + Math.random().toString(36).slice(2, 10);
            db.users[uid] = { email: email, pw: h, name: "", role: "", approved: false, grade: "", pending: true };
            db.session = uid; persist();
            return { uid: uid, email: email, displayName: "" };
          });
        });
      },
      signIn: function (email, pw) {
        return ready(function () {
          var id = find(email);
          if (!id) throw authError("auth/invalid-credential");
          return hash(pw).then(function (h) {
            if (db.users[id].pw !== h) throw authError("auth/invalid-credential");
            db.session = id; persist(); emit();
            return current();
          });
        });
      },
      signInGoogle: function () { return Promise.reject(authError("auth/google-local")); },
      signOut: function () { db.session = null; persist(); emit(); return Promise.resolve(); },
      getUser: function (uid) {
        return ready(function () { var u = db.users[uid]; return u && !u.pending ? publicUser(uid) : null; });
      },
      createUser: function (uid, p) {
        return ready(function () { var pw = db.users[uid].pw, email = db.users[uid].email; db.users[uid] = Object.assign({}, p, { pw: pw, email: email }); persist(); });
      },
      updateUser: function (uid, patch) { return ready(function () { Object.assign(db.users[uid], patch); persist(); }); },
      listUsers: function (role) {
        return ready(function () {
          return Object.keys(db.users).filter(function (id) { return db.users[id].role === role && !db.users[id].pending; }).map(publicUser);
        });
      },
      getPortfolio: function (uid) { return ready(function () { return db.portfolios[uid] || null; }); },
      savePortfolio: function (uid, o) { return ready(function () { db.portfolios[uid] = clean(o); persist(); }); },
      getAssess: function (uid) { return ready(function () { return db.assess[uid] || null; }); },
      saveAssess: function (uid, o) { return ready(function () { db.assess[uid] = clean(o); persist(); }); }
    };
  }

  PF.createStore = function () {
    var cfg = (window.PF_CONFIG || {}).firebase;
    if (isConfigured(cfg)) {
      return firebaseStore(cfg).catch(function (e) {
        console.error("Firebase не загрузился, включён локальный режим:", e);
        return localStore();
      });
    }
    return Promise.resolve(localStore());
  };
})();
