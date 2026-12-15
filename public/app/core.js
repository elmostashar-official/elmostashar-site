/* ============================================================
   المستشار — النواة: تخزين، حسابات، تقدم، شهادات، تصدير PDF
   كود واحد بيشتغل في المتصفح وفي غلاف أندرويد (WebView) وفي ويندوز (Electron)
   ============================================================ */
(function () {
  "use strict";
  var D = window.MST_DATA;
  var KEY = "mst.state.v1";

  /* ---------- أدوات ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function uid(p) {
    return (p || "id") + "_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  }
  function nowISO() { return new Date().toISOString(); }
  function fmtDate(iso) {
    try {
      var d = new Date(iso);
      return d.toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" });
    } catch (e) { return String(iso).slice(0, 10); }
  }
  function arNum(n) {
    try { return Number(n).toLocaleString("ar-EG-u-nu-latn"); } catch (e) { return String(n); }
  }

  /* ---------- SHA-256 (بدون مكتبات، شغال على file://) ---------- */
  var K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];
  function sha256(msg) {
    var utf8 = unescape(encodeURIComponent(msg));
    var len = utf8.length, words = [], i, j;
    for (i = 0; i < len; i++) words[i >> 2] = (words[i >> 2] || 0) | (utf8.charCodeAt(i) << (24 - (i % 4) * 8));
    words[len >> 2] = (words[len >> 2] || 0) | (0x80 << (24 - (len % 4) * 8));
    var total = ((len + 8) >> 6) * 16 + 16;
    while (words.length < total) words.push(0);
    words[total - 1] = len * 8;
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var w = new Array(64);
    for (j = 0; j < total; j += 16) {
      for (i = 0; i < 16; i++) w[i] = words[j + i] | 0;
      for (i = 16; i < 64; i++) {
        var s0 = ror(w[i - 15], 7) ^ ror(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        var s1 = ror(w[i - 2], 17) ^ ror(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (i = 0; i < 64; i++) {
        var S1 = ror(e, 6) ^ ror(e, 11) ^ ror(e, 25);
        var ch = (e & f) ^ (~e & g);
        var t1 = (h + S1 + ch + K[i] + w[i]) | 0;
        var S0 = ror(a, 2) ^ ror(a, 13) ^ ror(a, 22);
        var maj = (a & b) ^ (a & c) ^ (b & c);
        var t2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    return H.map(function (x) { return ("00000000" + (x >>> 0).toString(16)).slice(-8); }).join("");
  }
  function ror(x, n) { return (x >>> n) | (x << (32 - n)); }
  function hashPass(pass, salt) { return sha256("mst1$" + salt + "$" + pass); }

  /* ---------- التخزين ---------- */
  var state = null;
  function defaults() {
    return {
      users: [],
      session: null,
      settings: JSON.parse(JSON.stringify(D.seed.settings)),
      codes: JSON.parse(JSON.stringify(D.seed.codes)),
      certificates: [],
      theme: "dark",
      createdAt: nowISO()
    };
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      state = raw ? JSON.parse(raw) : defaults();
    } catch (e) { state = defaults(); }
    if (!state || !state.users) state = defaults();
    if (!state.settings) state.settings = JSON.parse(JSON.stringify(D.seed.settings));
    if (!state.codes) state.codes = JSON.parse(JSON.stringify(D.seed.codes));
    if (!state.certificates) state.certificates = [];
    seedAdmin();
    return state;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.warn("save failed", e); }
  }
  function seedAdmin() {
    var email = D.seed.admin.email.toLowerCase();
    var exists = state.users.some(function (u) { return u.email === email; });
    if (!exists) {
      var salt = uid("s");
      state.users.push({
        id: "admin", name: D.seed.admin.name, email: email, phone: null,
        salt: salt, pass: hashPass(D.seed.admin.password, salt),
        role: "admin", createdAt: nowISO(),
        access: {}, likes: {}, done: {}, notes: {}, last: {}, points: 0
      });
      save();
    }
  }

  /* ---------- كورسات ---------- */
  function course(id) {
    for (var i = 0; i < D.courses.length; i++) if (D.courses[i].id === id) return D.courses[i];
    return null;
  }
  function user() {
    if (!state.session) return null;
    for (var i = 0; i < state.users.length; i++) if (state.users[i].id === state.session) return state.users[i];
    return null;
  }
  function hasAccess(u, c) {
    if (!u) return false;
    if (c.free) return true;
    if (u.role === "admin") return true;
    return !!(u.access && u.access[c.id]);
  }
  function progress(u, c) {
    if (!u || !u.done || !u.done[c.id]) return 0;
    var done = Object.keys(u.done[c.id]).filter(function (k) { return u.done[c.id][k]; }).length;
    return Math.round((done / c.lessons.length) * 100);
  }
  function doneCount(u, c) {
    if (!u || !u.done || !u.done[c.id]) return 0;
    return Object.keys(u.done[c.id]).filter(function (k) { return u.done[c.id][k]; }).length;
  }

  /* ---------- حسابات ---------- */
  function isEmail(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s); }
  function isPhone(s) { return /^\+?\d{8,15}$/.test(s.replace(/[\s-]/g, "")); }
  function normIdent(s) {
    s = String(s || "").trim();
    if (isEmail(s)) return s.toLowerCase();
    if (isPhone(s)) return s.replace(/[\s-]/g, "");
    return s;
  }
  function findByIdent(ident) {
    var k = normIdent(ident);
    for (var i = 0; i < state.users.length; i++) {
      var u = state.users[i];
      if (u.email === k || u.phone === k || (u.username && u.username === k.toLowerCase())) return u;
    }
    return null;
  }
  function signup(first, last, ident, username, pass, extra) {
    var name = (String(first || "").trim() + " " + String(last || "").trim()).trim();
    ident = normIdent(ident);
    username = String(username || "").trim().toLowerCase().replace(/^@+/, "");
    extra = extra || {};
    if (name.length < 2) return { error: "اكتب اسمك (حرفين على الأقل)." };
    if (!isEmail(ident) && !isPhone(ident)) return { error: "اكتب إيميل صحيح أو رقم موبايل صحيح." };
    if (String(pass).length < 6) return { error: "الباسورد لازم ٦ حروف أو أرقام على الأقل." };
    if (findByIdent(ident)) return { error: "الحساب ده موجود بالفعل. جرّب تسجيل الدخول." };
    if (username && !/^[a-z0-9_.]{3,20}$/.test(username)) return { error: "اسم المستخدم: ٣–٢٠ حرف إنجليزي أو أرقام أو _ ." };
    if (username && state.users.some(function (u) { return u.username === username; })) return { error: "اسم المستخدم ده محجوز." };
    var salt = uid("s");
    var u = {
      id: uid("u"), name: name,
      email: isEmail(ident) ? ident : null,
      phone: isPhone(ident) ? ident : null,
      salt: salt, pass: hashPass(pass, salt),
      username: username || null,
      firstName: String(first || "").trim(), lastName: String(last || "").trim(),
      dob: extra.dob || null, faculty: extra.faculty || null,
      gender: extra.gender || null, photo: extra.photo || null,
      verified: false,
      consents: extra.consents || null,
      role: "student", createdAt: nowISO(),
      access: {}, likes: {}, done: {}, notes: {}, last: {}, points: 0
    };
    state.users.push(u);
    state.session = u.id;
    save();
    return { user: u };
  }
  function login(ident, pass) {
    var u = findByIdent(ident);
    if (!u) return { error: "مفيش حساب بالبيانات دي." };
    if (u.verified === false) return { error: "الحساب لسه مش مفعّل. افتح لينك التحقق اللي على إيميلك." };
    if (u.pass !== hashPass(String(pass), u.salt)) return { error: "الباسورد غلط." };
    state.session = u.id;
    save();
    return { user: u };
  }
  function logout() { state.session = null; save(); }
  function updateUser(fn) {
    var u = user(); if (!u) return null;
    fn(u); save(); return u;
  }

  /* ---------- تقدم / تفاعل ---------- */
  function setDone(courseId, n, val) {
    return updateUser(function (u) {
      u.done = u.done || {}; u.done[courseId] = u.done[courseId] || {};
      var was = !!u.done[courseId][n];
      u.done[courseId][n] = !!val;
      if (val && !was) u.points = (u.points || 0) + 10;
      if (!val && was) u.points = Math.max(0, (u.points || 0) - 10);
    });
  }
  function setLast(courseId, n) {
    return updateUser(function (u) { u.last = u.last || {}; u.last[courseId] = n; });
  }
  function setNote(courseId, n, text) {
    return updateUser(function (u) {
      u.notes = u.notes || {}; u.notes[courseId] = u.notes[courseId] || {};
      if (text && text.trim()) u.notes[courseId][n] = text.trim();
      else delete u.notes[courseId][n];
    });
  }
  function setLike(courseId, v) {
    return updateUser(function (u) {
      u.likes = u.likes || {};
      u.likes[courseId] = u.likes[courseId] === v ? 0 : v;
    });
  }
  function likeCount(courseId) {
    var up = 0, down = 0;
    state.users.forEach(function (u) {
      var v = u.likes && u.likes[courseId];
      if (v === 1) up++; else if (v === -1) down++;
    });
    return { up: up, down: down };
  }
  function redeem(code, courseId) {
    var u = user();
    if (!u) return { error: "لازم تسجل دخول الأول." };
    var k = String(code || "").trim().toUpperCase();
    var found = null;
    for (var i = 0; i < state.codes.length; i++) if (state.codes[i].code === k) found = state.codes[i];
    if (!found) return { error: "الكود مش موجود." };
    if (found.usedBy) return { error: "الكود ده مستخدم بالفعل." };
    if (courseId && found.courseId !== courseId) return { error: "الكود ده لكورس تاني." };
    found.usedBy = u.id; found.usedAt = nowISO();
    u.access = u.access || {}; u.access[found.courseId] = true;
    save();
    return { ok: true, courseId: found.courseId };
  }

  /* ---------- الشهادات ---------- */
  function certCode() {
    var y = new Date().getFullYear();
    var s = "MST-" + y + "-";
    var chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    for (var i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return s;
  }
  function issueCert(courseId) {
    var u = user(); var c = course(courseId);
    if (!u || !c) return { error: "مش مسجل دخول." };
    if (progress(u, c) < 100) return { error: "لازم تخلص كل دروس الكورس الأول." };
    var existing = null;
    for (var i = 0; i < state.certificates.length; i++) {
      if (state.certificates[i].userId === u.id && state.certificates[i].courseId === courseId) existing = state.certificates[i];
    }
    if (existing) return { cert: existing, existing: true };
    var cert = {
      code: certCode(), userId: u.id, userName: u.name, courseId: courseId,
      courseTitle: c.title, issuedAt: nowISO()
    };
    state.certificates.push(cert);
    u.points = (u.points || 0) + 100;
    save();
    return { cert: cert };
  }
  function findCert(code) {
    var k = String(code || "").trim().toUpperCase();
    for (var i = 0; i < state.certificates.length; i++) if (state.certificates[i].code === k) return state.certificates[i];
    return null;
  }
  function myCerts() {
    var u = user(); if (!u) return [];
    return state.certificates.filter(function (c) { return c.userId === u.id; });
  }

  /* ---------- حفظ الملفات: أندرويد / ويندوز / متصفح ---------- */
  function b64ToBytes(b64) {
    var bin = atob(b64), arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }
  function bytesToB64(bytes) {
    var s = "", chunk = 0x8000;
    for (var i = 0; i < bytes.length; i += chunk) {
      s += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(s);
  }
  function saveFile(name, bytes, mime) {
    var b64 = bytesToB64(bytes);
    if (window.AndroidApp && window.AndroidApp.saveBase64File) {
      var r = window.AndroidApp.saveBase64File(name, b64);
      return Promise.resolve({ where: "android", result: r });
    }
    if (window.desktop && window.desktop.saveFile) {
      return window.desktop.saveFile(name, b64).then(function (r) { return { where: "desktop", result: r }; });
    }
    var blob = new Blob([bytes], { type: mime || "application/octet-stream" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    return Promise.resolve({ where: "browser" });
  }

  /* ---------- PDF: شهادة A4 أفقية (صورة JPEG داخل PDF) ---------- */
  function buildCertCanvas(cert) {
    var W = 1654, H = 1169; // A4 landscape @150dpi
    var cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    var x = cv.getContext("2d");

    var g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#0B1A24"); g.addColorStop(.55, "#0C2430"); g.addColorStop(1, "#08202A");
    x.fillStyle = g; x.fillRect(0, 0, W, H);

    // زخرفة
    var rg = x.createRadialGradient(W * .85, -60, 40, W * .85, -60, 700);
    rg.addColorStop(0, "rgba(24,200,166,.30)"); rg.addColorStop(1, "rgba(24,200,166,0)");
    x.fillStyle = rg; x.fillRect(0, 0, W, H);
    var rg2 = x.createRadialGradient(120, H + 40, 30, 120, H + 40, 560);
    rg2.addColorStop(0, "rgba(233,201,124,.20)"); rg2.addColorStop(1, "rgba(233,201,124,0)");
    x.fillStyle = rg2; x.fillRect(0, 0, W, H);

    // إطار
    x.strokeStyle = "rgba(233,201,124,.55)"; x.lineWidth = 3;
    x.strokeRect(46, 46, W - 92, H - 92);
    x.strokeStyle = "rgba(24,200,166,.35)"; x.lineWidth = 1.5;
    x.strokeRect(62, 62, W - 124, H - 124);

    x.textAlign = "center"; x.direction = "rtl";
    var font = function (w, s) { return w + " " + s + "px Cairo, 'Segoe UI', sans-serif"; };

    x.fillStyle = "#18C8A6";
    x.font = font(700, 30);
    x.fillText("المستشار | El Mostashar", W / 2, 165);

    x.fillStyle = "#E9C97C";
    x.font = font(800, 62);
    x.fillText("شهادة إتمام", W / 2, 275);

    x.fillStyle = "rgba(237,243,250,.72)";
    x.font = font(600, 24);
    x.fillText("تشهد منصة المستشار بأن الطالب", W / 2, 355);

    x.fillStyle = "#FFFFFF";
    x.font = font(800, 58);
    x.fillText(cert.userName, W / 2, 455);

    x.fillStyle = "rgba(237,243,250,.72)";
    x.font = font(600, 24);
    x.fillText("قد أتم بنجاح كورس", W / 2, 525);

    x.fillStyle = "#18C8A6";
    x.font = font(800, 44);
    x.fillText(cert.courseTitle, W / 2, 605);

    x.fillStyle = "rgba(237,243,250,.62)";
    x.font = font(600, 22);
    x.fillText("وذلك بعد إتمام جميع دروس الكورس على منصة المستشار", W / 2, 675);

    // فاصل
    x.strokeStyle = "rgba(255,255,255,.16)"; x.lineWidth = 1.5;
    x.beginPath(); x.moveTo(W * .18, 735); x.lineTo(W * .82, 735); x.stroke();

    // ختم
    x.beginPath(); x.arc(W / 2, 845, 62, 0, Math.PI * 2);
    x.strokeStyle = "rgba(233,201,124,.85)"; x.lineWidth = 3; x.stroke();
    x.beginPath(); x.arc(W / 2, 845, 50, 0, Math.PI * 2);
    x.strokeStyle = "rgba(233,201,124,.35)"; x.lineWidth = 1.5; x.stroke();
    x.fillStyle = "#E9C97C"; x.font = font(800, 34);
    x.fillText("م", W / 2, 858);

    // بيانات التحقق
    x.textAlign = "right"; x.direction = "rtl";
    x.fillStyle = "rgba(237,243,250,.85)"; x.font = font(700, 22);
    x.fillText("رقم التحقق: " + cert.code, W - 110, H - 150);
    x.fillStyle = "rgba(237,243,250,.55)"; x.font = font(600, 19);
    x.fillText("تاريخ الإصدار: " + fmtDate(cert.issuedAt), W - 110, H - 115);
    x.fillText("للتحقق: منصة المستشار ← شهاداتي ← تحقق من شهادة", W - 110, H - 85);

    x.textAlign = "left"; x.direction = "ltr";
    x.fillStyle = "rgba(237,243,250,.5)"; x.font = font(600, 18);
    x.fillText("El Mostashar Learning Platform", 110, H - 85);
    return cv;
  }

  function pdfFromJpeg(jpegBytes, wPt, hPt) {
    var enc = [];
    function str(s) { for (var i = 0; i < s.length; i++) enc.push(s.charCodeAt(i) & 0xff); }
    var offsets = {};
    function obj(num, body) { offsets[num] = enc.length; str(num + " 0 obj\n" + body + "\nendobj\n"); }

    str("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
    obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
    obj(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
    obj(3, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + wPt + " " + hPt + "] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>");
    var content = "q " + wPt + " 0 0 " + hPt + " 0 0 cm /Im0 Do Q";
    obj(4, "<< /Length " + content.length + " >>\nstream\n" + content + "\nendstream");
    // الصورة
    offsets[5] = enc.length;
    str("5 0 obj\n<< /Type /XObject /Subtype /Image /Width " + 1654 + " /Height " + 1169 +
      " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + jpegBytes.length + " >>\nstream\n");
    for (var i = 0; i < jpegBytes.length; i++) enc.push(jpegBytes[i]);
    str("\nendstream\nendobj\n");

    var xref = enc.length;
    str("xref\n0 6\n0000000000 65535 f \n");
    for (var n = 1; n <= 5; n++) {
      var off = String(offsets[n]);
      while (off.length < 10) off = "0" + off;
      str(off + " 00000 n \n");
    }
    str("trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF\n");
    return new Uint8Array(enc);
  }

  function exportCert(cert) {
    var cv = buildCertCanvas(cert);
    var dataUrl = cv.toDataURL("image/jpeg", 0.92);
    var b64 = dataUrl.split(",")[1];
    var bytes = pdfFromJpeg(b64ToBytes(b64), 842, 595);
    var safeName = "شهادة-" + cert.code + ".pdf";
    return saveFile(safeName, bytes, "application/pdf").then(function (r) {
      return { saved: r, canvas: cv, dataUrl: dataUrl, name: safeName };
    });
  }

  /* ---------- تصدير ---------- */
  window.MST = {
    esc: esc, uid: uid, arNum: arNum, fmtDate: fmtDate, nowISO: nowISO,
    state: function () { return state; },
    load: load, save: save, defaults: defaults,
    course: course, courses: function () { return D.courses; },
    brand: D.brand,
    user: user, hasAccess: hasAccess, progress: progress, doneCount: doneCount,
    signup: signup, login: login, logout: logout, updateUser: updateUser,
    findByIdent: function (i) { return findByIdent(i); },
    setDone: setDone, setLast: setLast, setNote: setNote, setLike: setLike, likeCount: likeCount,
    redeem: redeem, issueCert: issueCert, findCert: findCert, myCerts: myCerts, exportCert: exportCert,
    saveFile: saveFile, isEmail: isEmail, isPhone: isPhone,
    buildCertCanvas: buildCertCanvas, _sha256: sha256,
    certPdfBase64: function (cert) {
      var cv = buildCertCanvas(cert);
      var b64 = cv.toDataURL("image/jpeg", 0.92).split(",")[1];
      var bytes = pdfFromJpeg(b64ToBytes(b64), 842, 595);
      return bytesToB64(bytes);
    }
  };
})();
