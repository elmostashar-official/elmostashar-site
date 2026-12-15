/* ============================================================
   المستشار — الواجهة (٢): الدخول، حسابي، الشهادات، التفعيل، لوحة الأدمن
   ============================================================ */
(function () {
  "use strict";
  var M = window.MST, D = window.MST_DATA;
  var esc = M.esc, U = null;
  function ui() { return window.MST_UI; }

  /* ---------- بوابة الدفع: مكان جاهز لتركيب بوابة لاحقًا ---------- */
  var PaymentGateway = {
    id: "manual",
    label: "الدفع الإلكتروني",
    available: false,
    /* لتوصيل بوابة (Paymob / XPay / Stripe):
       غيّر available لـ true، ونفّذ start() ترجع { status:"paid", ref } أو { status:"failed" }.
       كل شاشات الدفع بتقرأ من الكائن ده، فمش محتاج تلمس أي شاشة. */
    start: function () {
      return Promise.reject(new Error("مفيش بوابة دفع متوصلة لسه"));
    }
  };
  window.MST_PAYMENT = PaymentGateway;

  /* ---------- الدخول / التسجيل ---------- */
  var signupStep = 1;
  var draft = {};

  function viewAuth(r) {
    var mode = r.query.mode === "signup" ? "signup" : "login";
    if (mode === "login") return loginCard();
    return signupStep === 1 ? signupStep1() : signupStep2();
  }

  function loginCard() {
    return '<div class="auth-wrap"><div class="card auth-card">' +
      '<div class="row" style="margin-bottom:16px">' +
      '<button class="tab on" data-action="auth-mode" data-v="login">تسجيل دخول</button>' +
      '<button class="tab" data-action="auth-mode" data-v="signup">حساب جديد</button></div>' +
      "<h1>أهلاً بيك تاني</h1>" +
      '<p class="tiny muted" style="margin:2px 0 0">دخل بالإيميل أو اسم المستخدم.</p>' +
      '<div class="field"><label>الإيميل أو اسم المستخدم</label>' +
      '<input class="inp" id="f-ident" inputmode="email" autocomplete="username" placeholder="name@mail.com أو ahmed_samy"></div>' +
      '<div class="field"><label>الباسورد</label>' +
      '<input class="inp" id="f-pass" type="password" autocomplete="current-password"></div>' +
      '<div class="err" id="f-err"></div>' +
      '<button class="btn" data-action="auth-submit" data-mode="login">دخول</button>' +
      '<div class="divider"></div>' +
      '<button class="btn ghost" data-action="google-soon" style="gap:8px">' +
      '<span style="font-weight:800;font-size:15px">G</span> الدخول بحساب Google</button>' +
      '<p class="hint" style="margin-top:8px">Google محتاج إعداد Firebase — الزرار جاهز وبيتفتح لما المفاتيح تتضاف.</p>' +
      '<p class="hint">مفيش حساب؟ <a href="#/auth?mode=signup" style="color:var(--acc);font-weight:700">اعمل واحد</a></p>' +
      "</div></div>";
  }

  function stepDots(n) {
    return '<div class="row" style="gap:6px;margin-bottom:14px">' +
      [1, 2].map(function (i) {
        return '<span style="flex:1;height:4px;border-radius:99px;background:' + (i <= n ? "var(--acc)" : "var(--surface-2)") + '"></span>';
      }).join("") + "</div>";
  }

  function signupStep1() {
    return '<div class="auth-wrap"><div class="card auth-card">' +
      stepDots(1) +
      '<div class="row" style="margin-bottom:10px">' +
      '<button class="tab" data-action="auth-mode" data-v="login">تسجيل دخول</button>' +
      '<button class="tab on" data-action="auth-mode" data-v="signup">حساب جديد</button></div>' +
      "<h1>خطوة ١ من ٢</h1>" +
      '<p class="tiny muted" style="margin:2px 0 0">بياناتك الأساسية.</p>' +
      '<div class="field"><label>الإيميل</label><input class="inp" id="s-email" inputmode="email" autocomplete="email" placeholder="name@mail.com" value="' + esc(draft.email || "") + '"></div>' +
      '<div class="field"><label>الاسم الأول</label><input class="inp" id="s-first" autocomplete="given-name" value="' + esc(draft.first || "") + '"></div>' +
      '<div class="field"><label>اسم العائلة</label><input class="inp" id="s-last" autocomplete="family-name" value="' + esc(draft.last || "") + '"></div>' +
      '<div class="field"><label>اسم المستخدم</label><input class="inp" id="s-user" autocomplete="username" placeholder="ahmed_samy" value="' + esc(draft.username || "") + '"></div>' +
      '<div class="field"><label>الباسورد</label><input class="inp" id="s-pass" type="password" autocomplete="new-password" placeholder="٦ حروف أو أرقام على الأقل"></div>' +
      '<div class="err" id="s-err"></div>' +
      '<button class="btn" data-action="signup-next">التالي</button>' +
      "</div></div>";
  }

  function signupStep2() {
    var SITE = "https://elmostashar.pages.dev";
    return '<div class="auth-wrap"><div class="card auth-card">' +
      stepDots(2) +
      "<h1>خطوة ٢ من ٢</h1>" +
      '<p class="tiny muted" style="margin:2px 0 0">بيانات الدراسة والموافقات.</p>' +
      '<div class="field"><label>تاريخ الميلاد</label><input class="inp" id="s-dob" type="date" value="' + esc(draft.dob || "") + '"></div>' +
      '<div class="field"><label>الكلية / السنة</label><input class="inp" id="s-faculty" placeholder="مثال: الحقوق — الفرقة الرابعة" value="' + esc(draft.faculty || "") + '"></div>' +
      '<div class="field"><label>النوع</label><select class="inp" id="s-gender">' +
      '<option value="">اختار</option>' +
      '<option value="male"' + (draft.gender === "male" ? " selected" : "") + ">ذكر</option>" +
      '<option value="female"' + (draft.gender === "female" ? " selected" : "") + ">أنثى</option>" +
      "</select></div>" +
      '<div class="field"><label>صورة شخصية (اختياري)</label>' +
      '<input class="inp" id="s-photo" type="file" accept="image/*" style="padding:10px 12px;height:auto"></div>' +

      '<div class="divider"></div>' +
      '<b style="font-size:13px">لازم توافق على التلاتة</b>' +
      '<label class="consent"><input type="checkbox" id="c-terms" data-action="consent">' +
      '<span>أوافق على <a href="' + SITE + '/terms" data-ext="1" style="color:var(--acc)">بنود الخدمة</a></span></label>' +
      '<label class="consent"><input type="checkbox" id="c-privacy" data-action="consent">' +
      '<span>أوافق على <a href="' + SITE + '/privacy" data-ext="1" style="color:var(--acc)">سياسة الخصوصية</a></span></label>' +
      '<label class="consent"><input type="checkbox" id="c-agreement" data-action="consent">' +
      '<span>أوافق على <a href="' + SITE + '/terms" data-ext="1" style="color:var(--acc)">اتفاقية المستخدم</a></span></label>' +

      '<div class="err" id="s-err2"></div>' +
      '<button class="btn" id="s-create" data-action="signup-create" disabled>إنشاء الحساب</button>' +
      '<p class="hint">الزرار بيتفتح بعد الموافقة على التلاتة. بنسجّل وقت الموافقة على الحساب.</p>' +
      '<button class="btn ghost" data-action="signup-back" style="margin-top:8px">رجوع</button>' +
      "</div></div>";
  }

  function viewVerifyEmail() {
    return '<div class="auth-wrap"><div class="card auth-card">' +
      '<div style="font-size:26px;text-align:center;margin-bottom:8px">✉</div>' +
      "<h1>فعّل إيميلك</h1>" +
      '<p class="tiny muted" style="margin:6px 0 0">الحساب اتعمل باسم <b>' + esc(draft.email || "") + '</b>، ومحتاج تفعيل قبل الدخول.</p>' +
      '<div class="divider"></div>' +
      '<p class="tiny muted" style="margin:0">لينك التحقق بيتبعت من Firebase Auth. لسه مش متظبط على الجهاز ده، فمفيش إيميل اتبعت فعليًا — مش هقول إنه اتبعت وهو ما اتبعتش.</p>' +
      '<div class="divider"></div>' +
      '<button class="btn" data-action="verify-local">فعّل الحساب دلوقتي (وضع تجربة)</button>' +
      '<p class="hint">ده مؤقت لحد ما Firebase يتربط: بعد الربط الزرار ده بيتشال والحساب بيتفعّل من اللينك بس.</p>' +
      "</div></div>";
  }

  function doLogin() {
    var ident = (document.getElementById("f-ident") || {}).value || "";
    var pass = (document.getElementById("f-pass") || {}).value || "";
    var errEl = document.getElementById("f-err");
    var res = M.login(ident, pass);
    if (res.error) { if (errEl) errEl.textContent = res.error; return; }
    ui().toast("أهلاً بيك تاني");
    location.hash = "#/home";
    ui().route();
  }

  function doAuth(mode) {
    var name = (document.getElementById("f-name") || {}).value || "";
    var username = (document.getElementById("f-user") || {}).value || "";
    var ident = (document.getElementById("f-ident") || {}).value || "";
    var pass = (document.getElementById("f-pass") || {}).value || "";
    var errEl = document.getElementById("f-err");
    var res = mode === "signup" ? M.signup(name, ident, pass, username) : M.login(ident, pass);
    if (res.error) { if (errEl) errEl.textContent = res.error; return; }
    ui().toast(mode === "signup" ? "أهلاً " + res.user.name : "أهلاً بيك تاني");
    location.hash = "#/home";
    ui().route();
  }

  /* ---------- حسابي ---------- */
  function viewAccount() {
    var u = M.user();
    if (!u) return viewAuth({ query: { mode: "login" } });
    var certs = M.myCerts();
    var finished = D.courses.filter(function (c) { return M.progress(u, c) === 100; }).length;
    var ident = u.email || u.phone || "";
    var html = '<div class="sec" style="margin-top:10px"><div class="card" style="padding:18px">' +
      '<div class="row"><div class="avatar-btn" style="width:52px;height:52px;font-size:20px">' + esc(u.name.trim().charAt(0)) + "</div>" +
      '<div class="grow"><b style="font-size:15px">' + esc(u.name) + "</b>" +
      '<div class="tiny muted">' + esc(ident) + (u.role === "admin" ? " · أدمن" : " · طالب") + "</div></div>" +
      '<span class="pill acc">' + M.arNum(u.points || 0) + " نقطة</span></div>" +
      '<div class="divider"></div>' +
      '<div class="row" style="justify-content:space-between"><span class="tiny muted">كورسات مكتملة</span><b>' + M.arNum(finished) + "</b></div>" +
      '<div class="row" style="justify-content:space-between;margin-top:6px"><span class="tiny muted">شهادات</span><b>' + M.arNum(certs.length) + "</b></div>" +
      "</div></div>";

    html += '<div class="sec"><div class="c-list">' +
      '<a class="c-row" href="#/certs"><div class="thumb" style="background:var(--grad-gold);color:#3A2A05">' + ui().ic("cert") + "</div>" +
      '<div class="grow"><h3>شهاداتي</h3><p>' + M.arNum(certs.length) + " شهادة · تحقق برقم</p></div></a>" +
      '<a class="c-row" href="#/settings"><div class="thumb" style="background:linear-gradient(135deg,#2E5BFF,#16297F)">' + ui().ic("gear") + "</div>" +
      '<div class="grow"><h3>الإعدادات</h3><p>إشعارات · مظهر · خط القراءة · اللغة</p></div></a>' +
      '<a class="c-row" href="#/verify"><div class="thumb" style="background:var(--grad)">' + ui().ic("ticket") + "</div>" +
      '<div class="grow"><h3>تحقق من شهادة</h3><p>اكتب رقم التحقق</p></div></a>' +
      (u.role === "admin" ? '<a class="c-row" href="#/admin"><div class="thumb" style="background:linear-gradient(135deg,#3B6BFF,#16297F)">' + ui().ic("gear") + "</div>" +
        '<div class="grow"><h3>لوحة الأدمن</h3><p>كورسات · أكواد · إعلانات · إحصائيات</p></div></a>' : "") +
      "</div></div>";

    html += '<div class="sec"><div class="card" style="padding:14px"><div class="row">' +
      '<div class="grow"><b style="font-size:13px">وضع الشاشة</b><p class="tiny muted" style="margin:2px 0 0">فاتح أو غامق</p></div>' +
      '<button class="btn sm ghost" data-action="theme">تبديل</button></div></div></div>';

    html += '<div class="sec"><button class="btn ghost" data-action="logout">تسجيل خروج</button>' +
      '<p class="hint" style="text-align:center">المستشار · الإصدار ' + esc(D.version) + " · بياناتك على جهازك</p></div>";
    return html;
  }

  /* ---------- الشهادات ---------- */
  function viewCerts() {
    var u = M.user();
    if (!u) return viewAuth({ query: { mode: "login" } });
    var certs = M.myCerts();
    var ready = D.courses.filter(function (c) { return M.progress(u, c) === 100; })
      .filter(function (c) { return !certs.some(function (x) { return x.courseId === c.id; }); });
    var html = '<div class="sec" style="margin-top:10px"><div class="sec-head"><h2>شهاداتي</h2>' +
      '<a class="more" href="#/verify">تحقق من شهادة</a></div>';
    if (!certs.length) {
      html += '<div class="card"><div class="list-empty">مفيش شهادات لسه.<br>خلص كورس كامل وهتطلع شهادتك هنا.</div></div>';
    } else {
      html += certs.map(function (c) {
        return '<div class="cert-card" style="margin-bottom:12px;cursor:pointer" data-action="cert-view" data-code="' + c.code + '">' +
          "<h3>" + esc(c.courseTitle) + "</h3>" +
          "<p>" + esc(c.userName) + " · " + esc(M.fmtDate(c.issuedAt)) + "</p>" +
          '<div class="cert-code">' + esc(c.code) + "</div></div>";
      }).join("");
    }
    html += "</div>";
    if (ready.length) {
      html += '<div class="sec"><div class="sec-head"><h2>جاهزة للاستلام</h2></div>' +
        ready.map(function (c) {
          return '<div class="card" style="padding:14px;margin-bottom:10px"><div class="row">' +
            '<div class="grow"><b style="font-size:13.5px">' + esc(c.title) + '</b><p class="tiny muted" style="margin:2px 0 0">خلصت كل الدروس</p></div>' +
            '<button class="btn sm gold" data-action="issue-cert" data-c="' + c.id + '">استلم</button></div></div>';
        }).join("") + "</div>";
    }
    return html;
  }

  function viewCert(code) {
    var cert = M.findCert(code);
    if (!cert) return '<div class="list-empty">الشهادة مش موجودة على الجهاز ده.</div>';
    return '<div class="sec" style="margin-top:10px"><div class="sec-head">' +
      '<a class="more" href="#/certs">رجوع</a><h2>الشهادة</h2></div>' +
      '<div class="card" style="padding:12px"><div id="cert-preview" style="border-radius:12px;overflow:hidden;background:#0B1A24"></div></div>' +
      '<div class="sec"><button class="btn gold" data-action="export-cert" data-code="' + cert.code + '">تحميل PDF</button>' +
      '<p class="hint" style="text-align:center">رقم التحقق: <b>' + esc(cert.code) + "</b> · " + esc(M.fmtDate(cert.issuedAt)) + "</p></div></div>";
  }
  function paintCertPreview() {
    var box = document.getElementById("cert-preview");
    if (!box) return;
    var code = (location.hash.split("/")[2] || "");
    var cert = M.findCert(code);
    if (!cert) return;
    var cv = M.buildCertCanvas(cert);
    cv.style.width = "100%"; cv.style.height = "auto"; cv.style.display = "block";
    box.innerHTML = ""; box.appendChild(cv);
  }

  function issue(courseId) {
    var r = M.issueCert(courseId);
    if (r.error) { ui().toast(r.error); return; }
    ui().toast(r.existing ? "الشهادة موجودة بالفعل" : "مبروك! الشهادة جاهزة");
    location.hash = "#/cert/" + r.cert.code;
    ui().route();
  }
  function exportCert(code) {
    var cert = M.findCert(code);
    if (!cert) return;
    ui().toast("بيتم تجهيز الـ PDF...");
    M.exportCert(cert).then(function (res) {
      ui().toast("الشهادة اتحفظت: " + res.name);
    }).catch(function (e) {
      ui().toast("حصلت مشكلة في الحفظ: " + e.message);
    });
  }

  /* ---------- التفعيل ---------- */
  function viewUnlock(courseId) {
    var c = M.course(courseId);
    if (!c) return '<div class="list-empty">الكورس مش موجود.</div>';
    var u = M.user();
    if (!u) return viewAuth({ query: { mode: "login" } });
    if (M.hasAccess(u, c)) {
      return '<div class="sec" style="margin-top:10px"><div class="card" style="padding:18px;text-align:center">' +
        '<b>الكورس مفتوح عندك ✓</b><p class="tiny muted" style="margin:6px 0 14px">تقدر تبدأ من أول درس.</p>' +
        '<a class="btn" href="#/course/' + c.id + '">افتح الكورس</a></div></div>';
    }
    return '<div class="sec" style="margin-top:10px"><div class="sec-head"><a class="more" href="#/course/' + c.id + '">رجوع</a><h2>فتح الكورس</h2></div>' +
      '<div class="card" style="padding:18px">' +
      '<b style="font-size:14px">' + esc(c.title) + '</b><p class="tiny muted" style="margin:4px 0 16px">السعر: ' + M.arNum(c.price) + " ج.م</p>" +
      '<div class="field"><label>كود التفعيل</label><input class="inp" id="f-code" placeholder="MOSTASHAR-XXXX" style="text-transform:uppercase"></div>' +
      '<div class="err" id="f-code-err"></div>' +
      '<button class="btn" data-action="redeem" data-c="' + c.id + '">تفعيل الكورس</button>' +
      '<div class="divider"></div>' +
      '<div class="row"><div class="grow"><b style="font-size:13px">' + esc(PaymentGateway.label) + "</b>" +
      '<p class="tiny muted" style="margin:2px 0 0">' + (PaymentGateway.available ? "متاح دلوقتي" : "قريبًا — لسه مفيش بوابة دفع متوصلة") + "</p></div>" +
      '<button class="btn sm ghost" disabled>' + (PaymentGateway.available ? "ادفع" : "قريبًا") + "</button></div>" +
      "</div></div>" +
      '<div class="sec"><div class="card" style="padding:14px"><p class="tiny muted" style="margin:0">' +
      "الكود بيتبعت من إدارة المستشار بعد الدفع (تحويل / كاش). كل كود بيستخدم مرة واحدة وبيتفتح على حسابك انت بس.</p></div></div>";
  }
  function doRedeem(courseId) {
    var el = document.getElementById("f-code");
    var errEl = document.getElementById("f-code-err");
    var r = M.redeem(el ? el.value : "", courseId);
    if (r.error) { if (errEl) errEl.textContent = r.error; return; }
    ui().toast("الكورس اتفتح ✓");
    location.hash = "#/course/" + r.courseId;
    ui().route();
  }

  /* ---------- تحقق من شهادة ---------- */
  function viewVerify() {
    return '<div class="sec" style="margin-top:10px"><div class="sec-head"><h2>تحقق من شهادة</h2></div>' +
      '<div class="card" style="padding:18px">' +
      '<p class="tiny muted" style="margin:0 0 12px">اكتب رقم التحقق اللي على الشهادة (زي MST-2026-ABC123).</p>' +
      '<div class="field"><label>رقم التحقق</label><input class="inp" id="f-verify" placeholder="MST-2026-XXXXXX" style="text-transform:uppercase"></div>' +
      '<div id="verify-out" style="margin-top:12px"></div>' +
      '<button class="btn" data-action="verify">تحقق</button></div></div>';
  }
  function doVerify() {
    var el = document.getElementById("f-verify");
    var out = document.getElementById("verify-out");
    var cert = M.findCert(el ? el.value : "");
    if (!cert) { out.innerHTML = '<div class="pill warn">مفيش شهادة بالرقم ده على الجهاز</div>'; return; }
    out.innerHTML = '<div class="card" style="padding:12px"><b style="font-size:13px">شهادة صحيحة ✓</b>' +
      '<p class="tiny muted" style="margin:4px 0 0">' + esc(cert.userName) + " · " + esc(cert.courseTitle) + "<br>" +
      esc(M.fmtDate(cert.issuedAt)) + " · " + esc(cert.code) + "</p></div>";
  }

  /* ---------- لوحة الأدمن ---------- */
  var adminTab = "stats";
  function viewAdmin() {
    var u = M.user();
    if (!u || u.role !== "admin") return '<div class="list-empty">الصفحة دي للإدارة بس.</div>';
    var st = M.state();
    var tabs = [{ id: "stats", l: "إحصائيات" }, { id: "ads", l: "إعلانات" }, { id: "codes", l: "أكواد" }, { id: "content", l: "المحتوى" }];
    var html = '<div class="sec" style="margin-top:10px"><div class="tabs">' + tabs.map(function (t) {
      return '<button class="tab' + (adminTab === t.id ? " on" : "") + '" data-action="admin-tab" data-v="' + t.id + '">' + t.l + "</button>";
    }).join("") + "</div></div>";

    if (adminTab === "stats") {
      var users = st.users.length;
      var completions = 0, likes = 0;
      st.users.forEach(function (x) {
        Object.keys(x.done || {}).forEach(function (cid) {
          Object.keys(x.done[cid]).forEach(function (k) { if (x.done[cid][k]) completions++; });
        });
        Object.keys(x.likes || {}).forEach(function (cid) { if (x.likes[cid] === 1) likes++; });
      });
      var used = st.codes.filter(function (c) { return c.usedBy; }).length;
      html += '<div class="stat-grid">' +
        '<div class="stat-tile"><b>' + M.arNum(users) + "</b><span>حساب مسجل</span></div>" +
        '<div class="stat-tile"><b>' + M.arNum(completions) + "</b><span>درس مخلص</span></div>" +
        '<div class="stat-tile"><b>' + M.arNum(st.certificates.length) + "</b><span>شهادة صادرة</span></div>" +
        '<div class="stat-tile"><b>' + M.arNum(used) + " / " + M.arNum(st.codes.length) + "</b><span>كود مستخدم</span></div>" +
        '<div class="stat-tile"><b>' + M.arNum(likes) + "</b><span>إعجاب</span></div>" +
        '<div class="stat-tile"><b>' + M.arNum(D.courses.length) + "</b><span>كورس</span></div>" +
        "</div>";
      html += '<div class="sec"><div class="sec-head"><h2>الحسابات على الجهاز</h2></div>' +
        st.users.map(function (x) {
          return '<div class="code-row"><code>' + esc(x.email || x.phone) + "</code>" +
            '<span class="grow tiny muted">' + esc(x.name) + "</span>" +
            '<span class="pill' + (x.role === "admin" ? " gold" : "") + '">' + (x.role === "admin" ? "أدمن" : M.arNum(x.points || 0) + " نقطة") + "</span></div>";
        }).join("") + "</div>";
      html += '<div class="sec"><div class="card" style="padding:14px"><p class="tiny muted" style="margin:0">' +
        "الأرقام دي من الحسابات اللي على الجهاز ده. لما نوصّل قاعدة بيانات (Firebase/Supabase) نفس اللوحة هتقرأ منها، والإحصاءات هتبقى لكل الطلبة.</p></div></div>";
    }

    if (adminTab === "ads") {
      var ad = st.settings.ads;
      html += '<div class="sec"><div class="card" style="padding:16px">' +
        '<div class="row"><div class="grow"><b style="font-size:13.5px">تشغيل الإعلانات</b>' +
        '<p class="tiny muted" style="margin:2px 0 0">مفتاح واحد بيشغّل ويقفل كل المساحات</p></div>' +
        '<div class="switch' + (ad.enabled ? " on" : "") + '" data-action="ad-toggle"><i></i></div></div>' +
        '<div class="divider"></div>' +
        '<div class="field"><label>عنوان البانر</label><input class="inp" id="ad-title" value="' + esc(ad.banner.title) + '"></div>' +
        '<div class="field"><label>نص البانر</label><input class="inp" id="ad-body" value="' + esc(ad.banner.body) + '"></div>' +
        '<div class="field"><label>نص الزرار</label><input class="inp" id="ad-cta" value="' + esc(ad.banner.cta) + '"></div>' +
        '<div class="field"><label>لينك الزرار</label><input class="inp" id="ad-link" value="' + esc(ad.banner.link) + '"></div>' +
        '<div class="field"><label>صورة الراعي (لينك صورة — اختياري)</label><input class="inp" id="ad-image" value="' + esc(ad.banner.image || "") + '" placeholder="https://.../banner.jpg"></div>' +
        '<div class="divider"></div>' +
        '<b style="font-size:13px">إعلان بيني (بين الدروس)</b>' +
        '<div class="row" style="margin-top:8px"><div class="grow"><p class="tiny muted" style="margin:0">بيظهر كل ٣ دروس</p></div>' +
        '<div class="switch' + (ad.interstitial && ad.interstitial.enabled ? " on" : "") + '" data-action="inter-toggle"><i></i></div></div>' +
        '<div class="field"><label>عنوان الإعلان البيني</label><input class="inp" id="inter-title" value="' + esc((ad.interstitial && ad.interstitial.title) || "") + '"></div>' +
        '<div class="field"><label>نصه</label><input class="inp" id="inter-body" value="' + esc((ad.interstitial && ad.interstitial.body) || "") + '"></div>' +
        '<div class="field"><label>لينكه</label><input class="inp" id="inter-link" value="' + esc((ad.interstitial && ad.interstitial.link) || "") + '"></div>' +
        '<div class="divider"></div>' +
        '<b style="font-size:13px">AdMob</b>' +
        '<p class="tiny muted" style="margin:4px 0 0">مفتاح واحد. مفيش SDK متضمّن لحد ما يبقى فيه حساب.</p>' +
        '<div class="field"><label>App ID</label><input class="inp" id="admob-key" value="' + esc((ad.admob && ad.admob.appKey) || "") + '" placeholder="ca-app-pub-...~..."></div>' +
        '<div class="field"><label>Banner unit</label><input class="inp" id="admob-banner" value="' + esc((ad.admob && ad.admob.bannerUnit) || "") + '"></div>' +
        '<div class="field"><label>Interstitial unit</label><input class="inp" id="admob-inter" value="' + esc((ad.admob && ad.admob.interstitialUnit) || "") + '"></div>' +
        '<button class="btn" data-action="ad-save" style="margin-top:14px">حفظ</button>' +
        "</div></div>";
      html += '<div class="sec"><div class="sec-head"><h2>معاينة</h2></div>' + ui().adBanner() + "</div>";
    }

    if (adminTab === "codes") {
      html += '<div class="sec"><div class="card" style="padding:16px">' +
        '<b style="font-size:13.5px">توليد أكواد تفعيل</b>' +
        '<div class="field"><label>الكورس</label><select class="inp" id="code-course">' +
        D.courses.filter(function (c) { return !c.free; }).map(function (c) {
          return '<option value="' + c.id + '">' + esc(c.title) + "</option>";
        }).join("") + "</select></div>" +
        '<div class="field"><label>العدد</label><input class="inp" id="code-count" type="number" min="1" max="50" value="5"></div>' +
        '<button class="btn" data-action="code-gen" style="margin-top:14px">توليد</button></div></div>';
      html += '<div class="sec"><div class="sec-head"><h2>الأكواد</h2><span class="tiny muted">' + M.arNum(st.codes.length) + "</span></div>" +
        st.codes.slice().reverse().map(function (c) {
          var cr = M.course(c.courseId);
          return '<div class="code-row"><code>' + esc(c.code) + "</code>" +
            '<span class="grow tiny muted">' + esc(cr ? cr.title : c.courseId) + "</span>" +
            (c.usedBy ? '<span class="pill warn">مستخدم</span>' : '<span class="pill acc">متاح</span>') +
            '<button class="btn sm ghost" data-action="code-copy" data-code="' + esc(c.code) + '">نسخ</button></div>';
        }).join("") + "</div>";
    }

    if (adminTab === "content") {
      html += '<div class="sec">' + D.courses.map(function (c) {
        return '<div class="card" style="padding:14px;margin-bottom:10px">' +
          '<div class="row"><div class="grow"><b style="font-size:13.5px">' + esc(c.title) + "</b>" +
          '<p class="tiny muted" style="margin:2px 0 0">' + M.arNum(c.lessons.length) + " درس · " + (c.free ? "مجاني" : M.arNum(c.price) + " ج.م") + "</p></div>" +
          '<a class="btn sm ghost" href="#/course/' + c.id + '">فتح</a></div>' +
          '<div class="divider"></div>' +
          c.lessons.map(function (l) {
            return '<div class="row tiny" style="justify-content:space-between;padding:3px 0">' +
              '<span class="muted">' + M.arNum(l.n) + ". " + esc(l.title) + "</span>" +
              (l.videoId ? '<a style="color:var(--acc)" href="https://www.youtube.com/watch?v=' + l.videoId + '" data-ext="1">يوتيوب</a>'
                         : '<span class="pill warn">قيد الرفع</span>') + "</div>";
          }).join("") + "</div>";
      }).join("") + "</div>";
      html += '<div class="sec"><div class="card" style="padding:14px"><p class="tiny muted" style="margin:0">' +
        "ربط فيديو يوتيوب بيتم من ملف الكتالوج (data.js) — الدرس بياخد videoId. رفع الفيديو نفسه بيتم على قناة المستشار، والتطبيق بيعرضه من هناك.</p></div></div>";
    }
    return html;
  }

  function genCodes() {
    var cid = (document.getElementById("code-course") || {}).value;
    var n = Math.min(50, Math.max(1, Number((document.getElementById("code-count") || {}).value) || 1));
    var st = M.state();
    var chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    for (var i = 0; i < n; i++) {
      var code = "MST-";
      for (var k = 0; k < 4; k++) {
        for (var j = 0; j < 4; j++) code += chars[Math.floor(Math.random() * chars.length)];
        if (k < 3) code += "-";
      }
      st.codes.push({ code: code, courseId: cid, usedBy: null, usedAt: null });
    }
    M.save();
    ui().toast(M.arNum(n) + " كود اتولد");
    ui().route();
  }

  /* ---------- التوجيه ---------- */
  function route(r) {
    if (r.name === "auth") return viewAuth(r);
    if (r.name === "verify-email") return viewVerifyEmail();
    if (r.name === "account") return viewAccount();
    if (r.name === "certs") return viewCerts();
    if (r.name === "cert") return viewCert(r.parts[0]);
    if (r.name === "verify") return viewVerify();
    if (r.name === "unlock") return viewUnlock(r.parts[0]);
    if (r.name === "admin") return viewAdmin();
    return null;
  }
  function afterRoute(r) {
    if (r.name === "cert") setTimeout(paintCertPreview, 30);
    if (r.name === "lesson" && window.MST_ADS) window.MST_ADS.maybeInterstitial();
  }

  function action(a, t) {
    if (a === "google-soon") {
      ui().sheet('<h3>Google Sign-In</h3><p class="tiny muted" style="margin:0 0 12px">محتاج إعداد Firebase (google-services.json) وتسجيل بصمة الشهادة، وكمان قرار قاعدة البيانات المشتركة. مش هحط زرار بيفتح صفحة جوجل ويرجع من غير تسجيل.</p><button class="btn ghost" data-action="close-sheet">تمام</button>');
      return true;
    }
    if (a === "auth-mode") { location.hash = "#/auth?mode=" + t.getAttribute("data-v"); return true; }
    if (a === "auth-submit") { doLogin(); return true; }
    if (a === "signup-next") {
      var email = ((document.getElementById("s-email") || {}).value || "").trim();
      var first = ((document.getElementById("s-first") || {}).value || "").trim();
      var last = ((document.getElementById("s-last") || {}).value || "").trim();
      var user = ((document.getElementById("s-user") || {}).value || "").trim();
      var pass = ((document.getElementById("s-pass") || {}).value || "");
      var err = document.getElementById("s-err");
      if (!M.isEmail(email)) { err.textContent = "اكتب إيميل صحيح."; return true; }
      if (first.length < 2 || last.length < 2) { err.textContent = "اكتب الاسم الأول واسم العائلة."; return true; }
      if (!/^[a-z0-9_.]{3,20}$/i.test(user)) { err.textContent = "اسم المستخدم: ٣–٢٠ حرف إنجليزي أو أرقام أو _ ."; return true; }
      if (pass.length < 6) { err.textContent = "الباسورد ٦ حروف على الأقل."; return true; }
      draft = { email: email, first: first, last: last, username: user.toLowerCase(), pass: pass };
      signupStep = 2;
      ui().route();
      return true;
    }
    if (a === "signup-back") { signupStep = 1; ui().route(); return true; }
    if (a === "consent") {
      var ok = ["c-terms", "c-privacy", "c-agreement"].every(function (id) {
        var el = document.getElementById(id);
        return el && el.checked;
      });
      var btn = document.getElementById("s-create");
      if (btn) btn.disabled = !ok;
      return true;
    }
    if (a === "signup-create") {
      var allOk = ["c-terms", "c-privacy", "c-agreement"].every(function (id) {
        var el = document.getElementById(id);
        return el && el.checked;
      });
      if (!allOk) { var e0 = document.getElementById("s-err2"); if (e0) e0.textContent = "لازم توافق على التلاتة الأول."; return true; }
      var dob = ((document.getElementById("s-dob") || {}).value || "");
      var fac = ((document.getElementById("s-faculty") || {}).value || "");
      var gen = ((document.getElementById("s-gender") || {}).value || "");
      var photoEl = document.getElementById("s-photo");
      var err2 = document.getElementById("s-err2");
      var finish = function (photo) {
        var at = new Date().toISOString();
        var res = M.signup(draft.first, draft.last, draft.email, draft.username, draft.pass, {
          dob: dob, faculty: fac, gender: gen, photo: photo || null,
          consents: {
            terms: { at: at, url: "https://elmostashar.pages.dev/terms", v: "2026-12" },
            privacy: { at: at, url: "https://elmostashar.pages.dev/privacy", v: "2026-12" },
            agreement: { at: at, url: "https://elmostashar.pages.dev/terms", v: "2026-12" }
          }
        });
        if (res.error) { if (err2) err2.textContent = res.error; return; }
        M.logout();
        signupStep = 1;
        location.hash = "#/verify-email";
        ui().route();
      };
      if (photoEl && photoEl.files && photoEl.files[0]) {
        var fr = new FileReader();
        fr.onload = function () { finish(fr.result); };
        fr.readAsDataURL(photoEl.files[0]);
      } else finish(null);
      return true;
    }
    if (a === "verify-local") {
      var u = M.findByIdent(draft.email || "");
      if (u) { u.verified = true; M.save(); M.login(draft.email, draft.pass); ui().toast("الحساب اتفعّل — أهلاً بيك"); location.hash = "#/home"; ui().route(); }
      return true;
    }
    if (a === "logout") { M.logout(); ui().toast("خرجت من الحساب"); location.hash = "#/home"; ui().route(); return true; }
    if (a === "redeem") { doRedeem(t.getAttribute("data-c")); return true; }
    if (a === "verify") { doVerify(); return true; }
    if (a === "export-cert") { exportCert(t.getAttribute("data-code")); return true; }
    if (a === "admin-tab") { adminTab = t.getAttribute("data-v"); ui().route(); return true; }
    if (a === "ad-toggle") {
      var st = M.state(); st.settings.ads.enabled = !st.settings.ads.enabled; M.save(); ui().route();
      ui().toast(st.settings.ads.enabled ? "الإعلانات شغالة" : "الإعلانات مقفولة"); return true;
    }
    if (a === "ad-save") {
      var s2 = M.state().settings.ads;
      function val(id) { var el = document.getElementById(id); return el ? el.value : ""; }
      s2.banner.title = val("ad-title");
      s2.banner.body = val("ad-body");
      s2.banner.cta = val("ad-cta");
      s2.banner.link = val("ad-link");
      s2.banner.image = val("ad-image");
      s2.interstitial = s2.interstitial || { enabled: false };
      s2.interstitial.title = val("inter-title");
      s2.interstitial.body = val("inter-body");
      s2.interstitial.link = val("inter-link");
      s2.admob = { enabled: !!val("admob-key"), appKey: val("admob-key"), bannerUnit: val("admob-banner"), interstitialUnit: val("admob-inter") };
      if (window.MST_ADS) {
        window.MST_ADS.admob.enabled = s2.admob.enabled;
        window.MST_ADS.admob.appKey = s2.admob.appKey;
        window.MST_ADS.admob.bannerUnit = s2.admob.bannerUnit;
        window.MST_ADS.admob.interstitialUnit = s2.admob.interstitialUnit;
        window.MST_ADS.initAdMob();
      }
      M.save(); ui().toast("الإعلان اتحفظ"); ui().route(); return true;
    }
    if (a === "inter-toggle") {
      var s3 = M.state().settings.ads;
      s3.interstitial = s3.interstitial || {};
      s3.interstitial.enabled = !s3.interstitial.enabled;
      M.save(); ui().route();
      ui().toast(s3.interstitial.enabled ? "الإعلان البيني شغال" : "الإعلان البيني مقفول");
      return true;
    }
    if (a === "close-sheet") { var sh = document.getElementById("sheet"); if (sh) sh.hidden = true; return true; }
    if (a === "code-gen") { genCodes(); return true; }
    if (a === "code-copy") {
      var code = t.getAttribute("data-code");
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(function () { ui().toast("اتنسخ: " + code); });
      else ui().toast(code);
      return true;
    }
    return false;
  }

  window.MST_UI2 = {
    route: route, afterRoute: afterRoute, action: action,
    issue: issue, view: function (code) { location.hash = "#/cert/" + code; ui().route(); },
    exportCert: exportCert, PaymentGateway: PaymentGateway
  };
})();
