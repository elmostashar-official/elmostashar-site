/* ============================================================
   المستشار — الواجهة (١): التوجيه، الشاشة الرئيسية، الكورسات، المشغل
   ============================================================ */
(function () {
  "use strict";
  var M = window.MST, D = window.MST_DATA;
  var esc = M.esc;
  var app, topbar, nav, toastEl, sheetEl;

  /* ---------- أيقونات ---------- */
  var I = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V21h13V9.5"/>',
    book: '<path d="M4 4.5h7a2 2 0 0 1 2 2V21a2.5 2.5 0 0 0-2.5-2.5H4z"/><path d="M20 4.5h-7a2 2 0 0 0-2 2V21a2.5 2.5 0 0 1 2.5-2.5H20z"/>',
    cert: '<circle cx="12" cy="9" r="5.5"/><path d="M8.5 13.5 7 21l5-2.5L17 21l-1.5-7.5"/>',
    user: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5c1.4-3.6 4.2-5.3 7.5-5.3s6.1 1.7 7.5 5.3"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19"/>',
    play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
    lock: '<rect x="5" y="10.5" width="14" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
    like: '<path d="M7 21V10l4.5-7a2 2 0 0 1 2.8 2.4L13 10h5.5a2 2 0 0 1 2 2.4l-1.6 7a2.4 2.4 0 0 1-2.3 1.6z"/><path d="M7 10H3.5v11H7"/>',
    dis: '<path d="M17 3v11l-4.5 7a2 2 0 0 1-2.8-2.4L11 14H5.5a2 2 0 0 1-2-2.4l1.6-7A2.4 2.4 0 0 1 7.4 3z"/><path d="M17 14h3.5V3H17"/>',
    share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.3 10.8 7.4-3.6M8.3 13.2l7.4 3.6"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    check: '<path d="m4.5 12.5 5 5 10-11"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v2.2M12 19.3v2.2M4.2 7.5l1.9 1.1M17.9 15.4l1.9 1.1M4.2 16.5l1.9-1.1M17.9 8.6l1.9-1.1"/>',
    ticket: '<path d="M4 8.5A2.5 2.5 0 0 0 6.5 6h11A2.5 2.5 0 0 0 20 8.5v1a2.5 2.5 0 0 0 0 5v1A2.5 2.5 0 0 0 17.5 18h-11A2.5 2.5 0 0 0 4 15.5v-1a2.5 2.5 0 0 0 0-5z"/>',
    note: '<path d="M5 4.5h9l5 5V19.5H5z"/><path d="M14 4.5v5h5"/>',
    star: '<path d="m12 3.5 2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.8l6-.7z"/>',
    bell: '<path d="M6.5 9.5a5.5 5.5 0 0 1 11 0c0 4 1.5 5.5 1.5 5.5H5s1.5-1.5 1.5-5.5z"/><path d="M10 18.5a2.2 2.2 0 0 0 4 0"/>',
    more: '<circle cx="12" cy="5.5" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="18.5" r="1.6" fill="currentColor" stroke="none"/>',
    chat: '<path d="M20 12.5c0 3.9-3.6 7-8 7-1 0-2-.15-2.9-.43L4.5 20.5l1.2-3.6A6.6 6.6 0 0 1 4 12.5c0-3.9 3.6-7 8-7s8 3.1 8 7z"/>',
    spark: '<path d="M12 3.5l1.7 4.6 4.8 1.7-4.8 1.7L12 16.1l-1.7-4.6L5.5 9.8l4.8-1.7z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>' 
  };
  function ic(name, cls) {
    return '<svg viewBox="0 0 24 24" class="' + (cls || "") + '" aria-hidden="true">' + (I[name] || "") + "</svg>";
  }

  /* ---------- toast / sheet ---------- */
  var toastT = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("on");
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove("on"); }, 2400);
  }
  function sheet(html) {
    sheetEl.innerHTML = '<div class="sheet">' + html + "</div>";
    sheetEl.hidden = false;
    sheetEl.onclick = function (e) { if (e.target === sheetEl) closeSheet(); };
  }
  function closeSheet() { sheetEl.hidden = true; sheetEl.innerHTML = ""; }

  /* ---------- أدوات عرض ---------- */
  function courseCard(c) {
    var u = M.user();
    var p = u ? M.progress(u, c) : 0;
    return '<a class="c-card" href="#/course/' + c.id + '">' +
      '<div class="c-cover" style="background:linear-gradient(135deg,' + c.color[0] + "," + c.color[1] + ')">' +
        '<span class="glyph">' + c.glyph + "</span>" +
        '<span class="badge pill ' + (c.free ? "acc" : "gold") + '">' + (c.free ? "مجاني" : M.arNum(c.price) + " ج.م") + "</span>" +
        '<span class="lessons">' + M.arNum(c.lessons.length) + " درس</span>" +
      "</div>" +
      '<div class="c-body"><h3>' + esc(c.title) + "</h3><p>" + esc(c.subtitle) + "</p>" +
      (p > 0 ? '<div class="c-bar"><i style="width:' + p + '%"></i></div>' : "") +
      "</div></a>";
  }
  function courseRow(c) {
    var u = M.user(), p = u ? M.progress(u, c) : 0;
    return '<a class="c-row" href="#/course/' + c.id + '">' +
      '<div class="thumb" style="background:linear-gradient(135deg,' + c.color[0] + "," + c.color[1] + ')">' + c.glyph + "</div>" +
      '<div class="grow"><h3>' + esc(c.title) + "</h3>" +
      "<p>" + esc(c.subtitle) + " · " + M.arNum(c.lessons.length) + " درس" + (p ? " · " + M.arNum(p) + "%" : "") + "</p></div>" +
      '<span class="pill ' + (c.free ? "acc" : "gold") + '">' + (c.free ? "مجاني" : M.arNum(c.price) + " ج.م") + "</span></a>";
  }
  function adBanner() {
    var st = M.state(), ad = st.settings.ads;
    if (!ad.enabled || !ad.banner || !ad.banner.title) return "";
    if (st.adsHidden) return "";
    var b = ad.banner;
    var img = b.image ? '<img src="' + esc(b.image) + '" alt="" style="width:52px;height:52px;border-radius:11px;object-fit:cover;flex:0 0 auto">' : "";
    return '<div class="ad" data-ad="banner"><span class="ad-tag">إعلان</span>' + img +
      '<div class="grow"><b>' + esc(b.title) + "</b><p>" + esc(b.body) + "</p></div>" +
      (b.cta ? '<a class="btn sm ghost" href="' + esc(b.link || "#") + '" data-ext="1">' + esc(b.cta) + "</a>" : "") +
      '<button class="x" data-action="hide-ad" aria-label="إغلاق">×</button></div>';
  }

  /* ---------- الهيدر والتنقل ---------- */
  function renderTop(route) {
    var st = M.state();
    topbar.innerHTML =
      '<div class="brand">' +
        '<div class="brand-mark">م</div>' +
        '<div class="brand-word">El Mostashar</div>' +
      "</div>" +
      '<div class="top-actions">' +
        '<a class="icon-btn" href="#/notifications" aria-label="الإشعارات">' + ic("bell") + "</a>" +
        '<a class="icon-btn" href="#/search" aria-label="البحث">' + ic("search") + "</a>" +
        '<button class="icon-btn" data-action="more" aria-label="المزيد">' + ic("more") + "</button>" +
      "</div>";
    var items = [
      { id: "home", href: "#/home", label: "الرئيسية", icon: "home" },
      { id: "library", href: "#/library", label: "المكتبة", icon: "book" },
      { id: "chat", href: "#/chat", label: "الشات", icon: "chat" },
      { id: "ai", href: "#/ai", label: "المستشار AI", icon: "spark" },
      { id: "account", href: "#/account", label: "حسابي", icon: "user" }
    ];
    nav.innerHTML = '<div class="nav-in">' + items.map(function (it) {
      var on = route.name === it.id || (it.id === "home" && (route.name === "search" || route.name === "notifications"));
      if (it.id === "library") on = on || route.name === "section" || route.name === "courses" || route.name === "course" || route.name === "lesson";
      if (it.id === "account") on = on || route.name === "certs" || route.name === "admin" || route.name === "unlock";
      return '<a class="nav-item' + (on ? " on" : "") + '" href="' + it.href + '">' + ic(it.icon) + "<span>" + it.label + "</span></a>";
    }).join("") + "</div>";
  }

  var SITE = "https://elmostashar.pages.dev";

  function moreSheet() {
    var u = M.user();
    sheet('<h3>المزيد</h3>' +
      '<a class="opt" href="#/settings">' + ic("gear") + " الإعدادات</a>" +
      '<a class="opt" href="' + SITE + '/terms" data-ext="1">' + ic("note") + " بنود الخدمة</a>" +
      '<a class="opt" href="' + SITE + '/privacy" data-ext="1">' + ic("lock") + " سياسة الخصوصية</a>" +
      '<a class="opt" href="' + SITE + '/terms" data-ext="1">' + ic("note") + " اتفاقية المستخدم</a>" +
      '<a class="opt" href="#/about">' + ic("star") + " حول التطبيق</a>" +
      '<button class="opt" data-action="share-app">' + ic("share") + " شارك التطبيق</button>" +
      '<a class="opt" href="https://t.me/ElMostasharContact_bot" data-ext="1">' + ic("chat") + " تواصل معنا</a>" +
      '<button class="opt" data-action="rate-app">' + ic("like") + " تقييم التطبيق</button>" +
      '<button class="btn ghost" data-action="close-sheet" style="margin-top:6px">إغلاق</button>');
  }

  function shareApp() {
    var text = "منصة المستشار التعليمية — كورسات وفيديوهات وملازم واختبارات";
    var url = M.brand.site;
    if (navigator.share) { navigator.share({ title: "المستشار", text: text, url: url }).catch(function () { }); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text + "\n" + url).then(function () { toast("اتنسخ لينك التطبيق"); });
      return;
    }
    toast(url);
  }

  function rateApp() {
    closeSheet();
    sheet('<h3>تقييم التطبيق</h3>' +
      '<p class="tiny muted" style="margin:0 0 12px">التطبيق لسه مش منشور على متجر، فمفيش صفحة تقييم أفتحها. أول ما ينزل هتلاقي الزرار هنا بيروح لصفحته.</p>' +
      '<button class="btn ghost" data-action="close-sheet">تمام</button>');
  }

  /* ---------- الإعدادات ---------- */
  function viewSettings() {
    var st = M.state();
    var prefs = st.prefs || (st.prefs = { notify: true, font: 100, lang: "ar" });
    var dark = st.theme !== "light";
    return '<div class="sec" style="margin-top:10px"><div class="sec-head">' +
      '<a class="more" href="#/home">رجوع</a><h2>الإعدادات</h2></div>' +

      '<div class="card" style="padding:14px">' +
      '<div class="row"><div class="grow"><b style="font-size:13.5px">الإشعارات</b>' +
      '<p class="tiny muted" style="margin:2px 0 0">تنبيهات الشهادات والدروس الجديدة</p></div>' +
      '<div class="switch' + (prefs.notify ? " on" : "") + '" data-action="pref-notify"><i></i></div></div>' +
      '<div class="divider"></div>' +
      '<div class="row"><div class="grow"><b style="font-size:13.5px">الوضع الليلي</b>' +
      '<p class="tiny muted" style="margin:2px 0 0">' + (dark ? "مفعّل" : "مقفول") + "</p></div>" +
      '<div class="switch' + (dark ? " on" : "") + '" data-action="pref-theme"><i></i></div></div>' +
      "</div>" +

      '<div class="sec"><div class="card" style="padding:14px">' +
      '<b style="font-size:13.5px">حجم خط القراءة</b>' +
      '<p class="tiny muted" style="margin:2px 0 10px">بيأثر على نص الملاحظات والمحتوى: ' + M.arNum(prefs.font) + "%</p>" +
      '<div class="row" style="gap:8px">' +
      [90, 100, 110, 125].map(function (v) {
        return '<button class="tab' + (prefs.font === v ? " on" : "") + '" data-action="pref-font" data-v="' + v + '" style="flex:1">' + M.arNum(v) + "%</button>";
      }).join("") + "</div></div></div>" +

      '<div class="sec"><div class="card" style="padding:14px">' +
      '<div class="row"><div class="grow"><b style="font-size:13.5px">اللغة</b>' +
      '<p class="tiny muted" style="margin:2px 0 0">العربية · English (قريبًا)</p></div>' +
      '<span class="pill acc">العربية</span></div>' +
      '<p class="hint" style="margin-top:10px">التطبيق عربي بالكامل دلوقتي. الترجمة الإنجليزية محتاجة ترجمة المحتوى نفسه، مش زرار.</p>' +
      "</div></div>" +

      '<div class="sec"><div class="card" style="padding:14px">' +
      '<div class="row"><div class="grow"><b style="font-size:13.5px">مسح البيانات المؤقتة</b>' +
      '<p class="tiny muted" style="margin:2px 0 0">بيمسح الكاش والإعلانات المخفية — حساباتك وتقدمك بيفضلوا</p></div>' +
      '<button class="btn sm ghost" data-action="clear-cache">مسح</button></div>' +
      "</div></div>" +

      '<div class="sec"><div class="card" style="padding:14px">' +
      '<b style="font-size:13.5px">المنصة</b>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">' +
      '<a class="tab" href="#/info/about">من نحن</a>' +
      '<a class="tab" href="#/info/contact">اتصل بنا</a>' +
      '<a class="tab" href="#/info/faq">الأسئلة الشائعة</a>' +
      '<a class="tab" href="#/info/partners">شركاء المستشار</a>' +
      '<a class="tab" href="#/info/refund">سياسة الاسترداد</a>' +
      '<a class="tab" href="#/info/report">الإبلاغ عن مشكلة</a>' +
      '<a class="tab" href="#/info/advertise">الإعلان معنا</a>' +
      '<a class="tab" href="#/info/jobs">وظائف</a>' +
      "</div></div></div>" +

      '<div class="sec"><div class="card" style="padding:14px">' +
      '<b style="font-size:13.5px">الصفحات القانونية</b>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">' +
      '<a class="tab" href="#/legal/terms">بنود الخدمة</a>' +
      '<a class="tab" href="#/legal/privacy">سياسة الخصوصية</a>' +
      '<a class="tab" href="#/legal/agreement">اتفاقية المستخدم</a>' +
      '<a class="tab" href="#/legal/license">رخصة الاستخدام</a>' +
      "</div></div></div>" +

      '<div class="sec"><div class="card" style="padding:14px">' +
      '<b style="font-size:13.5px">حسابك</b>' +
      '<p class="tiny muted" style="margin:2px 0 10px">' + (M.user() ? esc(M.user().username || M.user().email || M.user().phone) : "مش مسجل دخول") + "</p>" +
      '<button class="btn ghost" data-action="logout">تسجيل خروج</button></div></div></div>';
  }

  /* ---------- حول التطبيق ---------- */
  function viewInfo(key) {
    var I = window.MST_INFO || {};
    var titles = { about: "من نحن", faq: "الأسئلة الشائعة", refund: "سياسة الاسترداد", report: "الإبلاغ عن مشكلة",
                   advertise: "الإعلان معنا", jobs: "وظائف", partners: "شركاء المستشار", contact: "اتصل بنا" };
    if (key === "contact") {
      var rows = [["الإيميل", "elmostashar.official@proton.me", "mailto:elmostashar.official@proton.me"],
                  ["بوت التواصل", "t.me/ElMostasharContact_bot", "https://t.me/ElMostasharContact_bot"],
                  ["قناة تليجرام", "t.me/amostashar", "https://t.me/amostashar"],
                  ["يوتيوب", "youtube.com/@amostashar", "https://www.youtube.com/@amostashar"],
                  ["الموقع", "elmostashar.pages.dev", "https://elmostashar.pages.dev"]];
      var h = '<div class="sec" style="margin-top:10px"><div class="sec-head"><a class="more" href="#/settings">رجوع</a><h2>اتصل بنا</h2></div>';
      rows.forEach(function (r) {
        h += '<div class="card" style="padding:14px;margin-bottom:8px"><div class="row"><div class="grow"><b style="font-size:13px">' + r[0] +
             '</b><p class="tiny muted" style="margin:2px 0 0">' + r[1] + '</p></div>' +
             '<a class="tab" href="' + r[2] + '" target="_blank" rel="noopener">افتح</a></div></div>';
      });
      return h + "</div>";
    }
    var body = I[key] || "";
    var html = '<div class="sec" style="margin-top:10px"><div class="sec-head">' +
      '<a class="more" href="#/settings">رجوع</a><h2>' + (titles[key] || "صفحة") + "</h2></div>";
    body.split("\n\n").forEach(function (block) {
      var b = block.trim();
      if (!b) return;
      if (b.indexOf("## ") === 0) html += '<h3 style="font-size:13.5px;margin:14px 0 4px">' + esc(b.slice(3)) + "</h3>";
      else if (b.indexOf("> ") === 0) html += '<p style="font-size:12px;color:var(--acc);font-weight:700;margin:8px 0">' + esc(b.slice(2)) + "</p>";
      else html += '<p style="font-size:12.5px;line-height:1.9;color:var(--mut);margin:0 0 6px">' + esc(b) + "</p>";
    });
    if (key === "report" || key === "advertise" || key === "jobs") {
      html += '<a class="btn" style="display:block;text-align:center;margin-top:14px" href="mailto:elmostashar.official@proton.me">كلّمنا على الإيميل</a>';
    }
    return html + "</div>";
  }

  function viewLegal(key) {
    var L = window.MST_LEGAL || {};
    var titles = { license: "رخصة استخدام المحتوى", terms: "بنود الخدمة", privacy: "سياسة الخصوصية", agreement: "اتفاقية المستخدم" };
    var body = L[key] || "";
    var html = '<div class="sec" style="margin-top:10px"><div class="sec-head">' +
      '<a class="more" href="#/settings">رجوع</a><h2>' + (titles[key] || "صفحة") + "</h2></div>" +
      '<p class="tiny muted" style="margin:0 0 12px">آخر تحديث: 16 ديسمبر 2026</p>';
    body.split("\n\n").forEach(function (block) {
      var b = block.trim();
      if (!b) return;
      if (b.indexOf("## ") === 0) html += '<h3 style="font-size:13.5px;margin:14px 0 4px">' + esc(b.slice(3)) + "</h3>";
      else html += '<p style="font-size:12.5px;line-height:1.9;color:var(--mut);margin:0 0 6px">' + esc(b) + "</p>";
    });
    html += '<p class="tiny" style="margin-top:16px;color:var(--acc)">لو عندك سؤال: elmostashar.official@proton.me</p></div>';
    return html;
  }

  function viewAbout() {
    return '<div class="sec" style="margin-top:10px"><div class="sec-head">' +
      '<a class="more" href="#/home">رجوع</a><h2>حول التطبيق</h2></div>' +
      '<div class="card" style="padding:18px">' +
      '<div class="row"><div class="brand-mark" style="width:44px;height:44px;font-size:20px">م</div>' +
      '<div class="grow"><b style="font-size:15px">منصة المستشار التعليمية</b>' +
      '<div class="tiny muted">الإصدار ' + esc(D.version) + " · إعداد أحمد سامي</div></div></div>" +
      '<div class="divider"></div>' +
      '<p class="tiny muted" style="margin:0">كورسات وفيديوهات وملازم واختبارات وبودكاست في مكان واحد. الفيديوهات بتشتغل من قناة المستشار على يوتيوب، ومحتوى المنصة بيتضاف تدريجيًا.</p>' +
      '<div class="divider"></div>' +
      '<div class="row" style="justify-content:space-between"><span class="tiny muted">الموقع</span><a class="tiny" style="color:var(--acc)" href="' + SITE + '" data-ext="1">elmostashar.pages.dev</a></div>' +
      '<div class="row" style="justify-content:space-between;margin-top:6px"><span class="tiny muted">يوتيوب</span><a class="tiny" style="color:var(--acc)" href="https://www.youtube.com/@amostashar" data-ext="1">@amostashar</a></div>' +
      '<div class="row" style="justify-content:space-between;margin-top:6px"><span class="tiny muted">تليجرام</span><a class="tiny" style="color:var(--acc)" href="https://t.me/amostashar" data-ext="1">t.me/amostashar</a></div>' +
      "</div>" +
      '<p class="hint" style="text-align:center">بياناتك بتتخزن على جهازك في النسخة الحالية.</p></div>';
  }

  /* ---------- الشاشة الرئيسية ---------- */
  var SECTIONS = {
    library: {
      t: "المكتبة", ico: "▤", s: "كتب وقوانين ومراجع",
      body: "هنا هتلاقي الكتب والقوانين والمراجع PDF، تقراها من جوه التطبيق أو تنزلها.",
      hint: "الرف فاضي دلوقتي. أول ما أول كتاب يتضاف هتلاقيه هنا."
    },
    handouts: {
      t: "الملازم", ico: "✎", s: "ملازم ومراجعات",
      body: "ملازم المستشار والمراجعات، مرتبة بالمادة والسنة الدراسية.",
      hint: "مفيش ملازم مضافة لسه. أول مذكرة تخلص هتلاقيها هنا."
    },
    exams: {
      t: "الاختبارات", ico: "✓", s: "بنوك أسئلة وامتحانات",
      body: "امتحان بعد كل درس، وبنك أسئلة تقيس بيه مستواك قبل الامتحان.",
      hint: "البنك بيتجهز. مش هنحط أسئلة نص نص — لما تكون جاهزة هتظهر هنا."
    },
    podcast: {
      t: "البودكاست", ico: "♪", s: "حلقات صوتية",
      body: "حلقات المستشار الصوتية: شرح ومراجعات تسمعها في أي وقت.",
      hint: "الحلقات هتتربط هنا أول ما رابط البودكاست الرسمي يتأكد."
    }
  };

  function videoCount() {
    var n = 0;
    D.courses.forEach(function (c) { c.lessons.forEach(function (l) { if (l.videoId) n++; }); });
    return n;
  }
  function allVideos() {
    var out = [];
    D.courses.forEach(function (c) {
      c.lessons.forEach(function (l) { if (l.videoId) out.push({ c: c, l: l }); });
    });
    return out;
  }

  function tile(id, title, sub, ico, href, soon) {
    return '<a class="tile' + (soon ? " soon" : "") + '" href="' + href + '">' +
      (soon ? '<span class="soon-tag">قريبًا</span>' : "") +
      '<span class="ico">' + ico + "</span>" +
      "<b>" + esc(title) + "</b><span>" + esc(sub) + "</span></a>";
  }

  var feedFilter = "all";

  function ago(iso) {
    try {
      var d = (Date.now() - new Date(iso).getTime()) / 1000;
      var n, unit;
      if (d < 3600) { n = Math.max(1, Math.round(d / 60)); unit = "دقيقة"; }
      else if (d < 86400) { n = Math.round(d / 3600); unit = "ساعة"; }
      else if (d < 86400 * 30) { n = Math.round(d / 86400); unit = "يوم"; }
      else if (d < 86400 * 365) { n = Math.round(d / (86400 * 30)); unit = "شهر"; }
      else { n = Math.round(d / (86400 * 365)); unit = "سنة"; }
      return "من " + n + " " + plural(n, unit);
    } catch (e) { return ""; }
  }

  function plural(n, unit) {
    if (n === 1) return unit;
    if (n === 2) return unit + "ين";
    if (n >= 3 && n <= 10) {
      if (unit === "دقيقة") return "دقايق";
      if (unit === "ساعة") return "ساعات";
      if (unit === "يوم") return "أيام";
      if (unit === "شهر") return "شهور";
      return "سنين";
    }
    return unit;
  }

  function feedChips() {
    var chips = [
      { id: "all", t: "الكل" },
      { id: "رياضيات", t: "رياضيات" },
      { id: "دراسات", t: "دراسات" },
      { id: "قانون", t: "قانون" },
      { id: "مراجعات", t: "مراجعات" }
    ];
    return '<div class="chips">' + chips.map(function (c) {
      return '<button class="chip' + (feedFilter === c.id ? " on" : "") + '" data-action="feed-filter" data-v="' + c.id + '">' + c.t + "</button>";
    }).join("") + "</div>";
  }

  function feedItems() {
    var out = [];
    D.courses.forEach(function (c) {
      c.lessons.forEach(function (l) {
        if (!l.videoId) return;
        if (feedFilter === "مراجعات" && !l.review) return;
        if (feedFilter !== "all" && feedFilter !== "مراجعات" && c.subject !== feedFilter) return;
        out.push({ c: c, l: l });
      });
    });
    return out.reverse();
  }

  function viewHome() {
    var items = feedItems();
    var html = feedChips();
    if (!items.length) {
      html += '<div class="feed-empty">' +
        "<b>مفيش فيديوهات في «" + esc(feedFilter) + "» لسه</b>" +
        "<p>أول ما درس ينزل في القسم ده هتلاقيه هنا.</p></div>";
      return html;
    }
    html += '<div class="feed">' + items.map(function (v) {
      var st = (window.MST_STATS || {})[v.l.videoId] || {};
      var bits = ["المستشار"];
      if (st.v != null) bits.push(M.arNum(st.v) + " مشاهدة");
      if (st.p) bits.push(ago(st.p));
      if (v.l.dur) bits.push(esc(v.l.dur));
      var meta = bits.join(" · ");
      return '<a class="feed-item" href="#/lesson/' + v.c.id + "/" + v.l.n + '">' +
        '<div class="feed-thumb"><img src="https://i.ytimg.com/vi/' + v.l.videoId + '/mqdefault.jpg" alt="" loading="lazy"></div>' +
        '<div class="feed-meta">' +
          '<span class="feed-avatar">م</span>' +
          '<div class="feed-text"><b>' + esc(v.l.title) + "</b>" +
          '<span>' + meta + "</span></div>" +
          '<button class="feed-more" data-action="more" aria-label="المزيد">' + ic("more") + "</button>" +
        "</div></a>";
    }).join("") + "</div>";
    return html;
  }

  function channelsList(limit) {
    var chs = [
      { n: "يوتيوب", d: "الدروس والمراجعات", ico: "▶", u: "https://www.youtube.com/@amostashar" },
      { n: "تليجرام", d: "القناة الرسمية", ico: "✈", u: "https://t.me/amostashar" },
      { n: "الموقع", d: "elmostashar.pages.dev", ico: "◍", u: "https://elmostashar.pages.dev" }
    ];
    if (limit) chs = chs.slice(0, limit);
    return '<div class="ch-list">' + chs.map(function (c) {
      return '<a class="ch-row" href="' + c.u + '" data-ext="1">' +
        '<span class="ci">' + c.ico + "</span>" +
        '<div class="grow"><b>' + esc(c.n) + "</b><span>" + esc(c.d) + "</span></div>" +
        '<span class="pill">فتح</span></a>';
    }).join("") + "</div>";
  }

  function viewSection(id) {
    if (id === "channels") {
      return '<div class="sec" style="margin-top:10px"><div class="sec-head">' +
        '<a class="more" href="#/home">رجوع</a><h2>قنوات المستشار</h2></div>' +
        channelsList(0) +
        '<p class="hint">اللينكات دي بتفتح على المتصفح أو التطبيق بتاعها.</p></div>';
    }
    var s = SECTIONS[id];
    if (!s) return '<div class="list-empty">القسم مش موجود.</div>';
    return '<div class="sec" style="margin-top:10px"><div class="sec-head">' +
      '<a class="more" href="#/home">رجوع</a><h2>' + esc(s.t) + "</h2></div>" +
      '<div class="empty-card"><div class="eico">' + s.ico + "</div>" +
      "<b>" + esc(s.t) + " بتتجهز</b><p>" + esc(s.body) + "</p>" +
      '<p style="margin-top:10px;color:var(--txt);opacity:.75">' + esc(s.hint) + "</p></div>" +
      '<div class="sec"><div class="card" style="padding:14px"><p class="tiny muted" style="margin:0">' +
      "عايز تضيف حاجة هنا؟ ابعت من حسابك، والقسم ده بيتفتح أول ما يبقى فيه محتوى حقيقي.</p></div></div></div>";
  }

  function ring(p) {
    var r = 24, c = 2 * Math.PI * r, off = c * (1 - p / 100);
    return '<svg viewBox="0 0 56 56"><circle cx="28" cy="28" r="' + r + '" stroke="rgba(255,255,255,.18)"/>' +
      '<circle cx="28" cy="28" r="' + r + '" stroke="var(--acc)" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg>';
  }

  /* ---------- الكورسات ---------- */
  var filter = "all", q = "";
  function viewCourses() {
    var u = M.user();
    var list = D.courses.filter(function (c) {
      if (filter === "free" && !c.free) return false;
      if (filter === "paid" && c.free) return false;
      if (filter === "mine" && !(u && M.progress(u, c) > 0)) return false;
      if (q) {
        var hay = (c.title + " " + c.subtitle + " " + c.subject + " " + c.grade).toLowerCase();
        if (hay.indexOf(q.toLowerCase()) === -1) return false;
      }
      return true;
    });
    var tabs = [
      { id: "all", label: "الكل" }, { id: "free", label: "مجاني" },
      { id: "paid", label: "مدفوع" }, { id: "mine", label: "بدأته" }
    ];
    return '<div class="sec" style="margin-top:10px"><div class="search">' + ic("search") +
      '<input id="q" type="search" placeholder="دوّر على كورس أو مادة" value="' + esc(q) + '"></div></div>' +
      '<div class="tabs" style="margin-top:12px">' + tabs.map(function (t) {
        return '<button class="tab' + (filter === t.id ? " on" : "") + '" data-action="filter" data-v="' + t.id + '">' + t.label + "</button>";
      }).join("") + "</div>" +
      '<div class="sec"><div class="c-list">' +
      (list.length ? list.map(courseRow).join("") : '<div class="list-empty">مفيش كورس بالبحث ده.</div>') +
      "</div></div>";
  }

  /* ---------- تفاصيل الكورس ---------- */
  function viewCourse(id) {
    var c = M.course(id);
    if (!c) return '<div class="list-empty">الكورس مش موجود.</div>';
    var u = M.user();
    var p = u ? M.progress(u, c) : 0;
    var access = u ? M.hasAccess(u, c) : c.free;
    var lk = u ? M.likeCount(c.id) : { up: 0, down: 0 };
    var myLike = u && u.likes ? (u.likes[c.id] || 0) : 0;
    var cert = null;
    if (u) M.myCerts().forEach(function (x) { if (x.courseId === c.id) cert = x; });

    var html = '<div class="detail-hero" style="background:linear-gradient(135deg,' + c.color[0] + "," + c.color[1] + ')">' +
      '<div class="row"><a class="icon-btn" href="#/courses" style="background:rgba(0,0,0,.28);border-color:rgba(255,255,255,.25);color:#fff">' + ic("back") + "</a>" +
      '<span class="pill">' + esc(c.grade) + "</span>" +
      '<span class="pill">' + esc(c.subject) + "</span></div>" +
      "<h1>" + esc(c.title) + "</h1>" +
      '<div class="tiny" style="opacity:.85;font-weight:600">' + esc(c.subtitle) + " · " + M.arNum(c.lessons.length) + " درس · " + esc(c.teacher) + "</div>" +
      '<div class="meta">' + (c.free ? '<span class="pill acc">مجاني</span>' : '<span class="pill acc">' + M.arNum(c.price) + " ج.م</span>") +
      (u ? '<span class="pill">' + M.arNum(p) + "% خلصت</span>" : "") + "</div></div>";

    html += '<div class="actions">' +
      '<button class="act' + (myLike === 1 ? " on" : "") + '" data-action="like" data-v="1" data-c="' + c.id + '">' + ic("like") + "أعجبني " + M.arNum(lk.up) + "</button>" +
      '<button class="act' + (myLike === -1 ? " on dis" : "") + '" data-action="like" data-v="-1" data-c="' + c.id + '">' + ic("dis") + M.arNum(lk.down) + "</button>" +
      '<button class="act" data-action="share" data-c="' + c.id + '">' + ic("share") + "شارك مع صديق</button></div>";

    if (!access) {
      html += '<div class="sec"><div class="card" style="padding:18px;text-align:center">' +
        '<div style="font-size:26px;margin-bottom:6px">🔒</div>' +
        '<b style="font-size:14.5px">الكورس ده مدفوع</b>' +
        '<p class="tiny muted" style="margin:6px 0 14px">افتحه بكود تفعيل، أو استنى الدفع الإلكتروني (قريبًا).</p>' +
        '<a class="btn" href="#/unlock/' + c.id + '">عندي كود تفعيل</a></div></div>';
    }

    if (c.note) {
      html += '<div class="sec"><div class="card" style="padding:12px 14px"><div class="row">' +
        '<span style="color:var(--gold)">' + ic("note") + "</span>" +
        '<span class="tiny muted grow">' + esc(c.note) + "</span></div></div></div>";
    }

    if (cert) {
      html += '<div class="sec"><div class="cert-card" style="cursor:pointer" data-action="cert-view" data-code="' + cert.code + '">' +
        "<h3>شهادتك جاهزة 🎉</h3><p>" + esc(cert.code) + "</p>" +
        '<div class="cert-code">' + esc(cert.code) + "</div></div></div>";
    } else if (u && access && p === 100) {
      html += '<div class="sec"><div class="card" style="padding:16px;text-align:center">' +
        '<b style="font-size:14px">خلصت الكورس 👏</b><p class="tiny muted" style="margin:4px 0 12px">اطلع شهادتك باسمك ورقم التحقق.</p>' +
        '<button class="btn gold" data-action="issue-cert" data-c="' + c.id + '">استلم الشهادة PDF</button></div></div>';
    }

    html += '<div class="sec"><div class="sec-head"><h2>الدروس</h2><span class="tiny muted">' +
      (u ? M.arNum(M.doneCount(u, c)) + " من " + M.arNum(c.lessons.length) : M.arNum(c.lessons.length) + " درس") + "</span></div>";

    html += c.lessons.map(function (l) {
      var done = u && u.done[c.id] && u.done[c.id][l.n];
      var locked = !access;
      var pending = l.pending || !l.videoId;
      var tag = locked ? '<span class="lock">' + ic("lock") + "</span>"
        : (pending ? '<span class="pill warn">قيد الرفع</span>'
        : (done ? '<span style="color:var(--acc)">' + ic("check") + "</span>" : '<span class="tiny muted">' + esc(l.dur || "فيديو") + "</span>"));
      return '<div class="lrow' + (done ? " done" : "") + (locked || pending ? "" : " playable") + '"' +
        (locked || pending ? "" : ' data-action="open-lesson" data-c="' + c.id + '" data-n="' + l.n + '"') + ">" +
        '<div class="num">' + (done ? "✓" : M.arNum(l.n)) + "</div>" +
        '<div class="grow"><h4>' + esc(l.title) + "</h4><p>" +
        (l.review ? "مراجعة نهائية" : "الدرس " + M.arNum(l.n)) + "</p></div>" + tag + "</div>";
    }).join("");
    html += "</div>";
    return html;
  }

  /* ---------- مشغل الدرس ---------- */
  var playing = {};
  function viewLesson(courseId, n) {
    var c = M.course(courseId);
    if (!c) return '<div class="list-empty">الدرس مش موجود.</div>';
    var u = M.user();
    if (!u) return '<div class="list-empty">سجّل دخول عشان تشوف الدرس.</div>';
    var idx = -1;
    for (var i = 0; i < c.lessons.length; i++) if (c.lessons[i].n === Number(n)) idx = i;
    if (idx < 0) return '<div class="list-empty">الدرس مش موجود.</div>';
    var l = c.lessons[idx];
    if (!M.hasAccess(u, c)) return '<div class="list-empty">الكورس مدفوع. <a href="#/unlock/' + c.id + '" style="color:var(--acc)">افتح بكود</a></div>';
    if (!l.videoId) return '<div class="list-empty">الدرس ده قيد الرفع. <a href="#/course/' + c.id + '" style="color:var(--acc)">ارجع للكورس</a></div>';

    var prev = idx > 0 ? c.lessons[idx - 1] : null;
    var next = idx < c.lessons.length - 1 ? c.lessons[idx + 1] : null;
    var done = u.done[c.id] && u.done[c.id][l.n];
    var note = (u.notes && u.notes[c.id] && u.notes[c.id][l.n]) || "";
    var thumb = "https://i.ytimg.com/vi/" + l.videoId + "/mqdefault.jpg";
    var embed = "https://www.youtube-nocookie.com/embed/" + l.videoId + "?rel=0&modestbranding=1&playsinline=1&autoplay=1";

    var html = '<div class="sec" style="margin-top:8px"><div class="row" style="margin-bottom:10px">' +
      '<a class="icon-btn" href="#/course/' + c.id + '">' + ic("back") + "</a>" +
      '<div class="grow"><div class="tiny muted">' + esc(c.title) + "</div>" +
      '<b style="font-size:14px">' + esc(l.title) + "</b></div></div>";

    html += '<div class="player-wrap">';
    if (playing[l.videoId]) {
      html += '<div id="yt-host" style="width:100%;height:100%"></div>';
    } else {
      html += '<img src="' + thumb + '" alt="">' +
        '<div class="play-layer" data-action="play" data-vid="' + l.videoId + '"><div class="play-btn">' + ic("play") + "</div></div>";
    }
    html += "</div>";

    html += '<div class="row" style="margin-top:12px;gap:8px">' +
      '<button class="btn ' + (done ? "ghost" : "") + '" data-action="toggle-done" data-c="' + c.id + '" data-n="' + l.n + '">' +
      (done ? "تم — شيل العلامة" : "علّم كدرس مخلص") + "</button>" +
      '<a class="btn ghost sm" href="https://www.youtube.com/watch?v=' + l.videoId + '" data-ext="1" style="width:auto;white-space:nowrap">يوتيوب</a></div>' +
      '<div class="sec" style="margin-top:10px"><button class="btn ghost" data-action="share-lesson" data-c="' + c.id + '" data-n="' + l.n + '">' + ic("share") + ' شارك مع صديق</button></div>';

    html += '<div class="sec"><div class="sec-head"><h2>ملاحظاتك على الدرس</h2><span class="tiny muted">بتتحفظ تلقائي</span></div>' +
      '<textarea class="note-box" id="note" data-c="' + c.id + '" data-n="' + l.n + '" placeholder="اكتب أي حاجة عايز تفتكرها...">' + esc(note) + "</textarea></div>";

    html += '<div class="sec"><div class="row" style="gap:8px">' +
      (prev ? '<a class="btn ghost sm" href="#/lesson/' + c.id + "/" + prev.n + '" style="flex:1">الدرس السابق</a>' : "") +
      (next ? '<a class="btn sm" href="#/lesson/' + c.id + "/" + next.n + '" style="flex:1">الدرس الجاي</a>'
            : '<a class="btn sm" href="#/course/' + c.id + '" style="flex:1">خلصت الكورس</a>') +
      "</div></div>";

    html += '<div class="sec"><div class="sec-head"><h2>باقي الدروس</h2></div>' +
      c.lessons.map(function (x) {
        var d = u.done[c.id] && u.done[c.id][x.n];
        return '<div class="lrow' + (d ? " done" : "") + (x.n === l.n ? "" : " playable") + '"' +
          (x.videoId ? ' data-action="open-lesson" data-c="' + c.id + '" data-n="' + x.n + '"' : "") + ">" +
          '<div class="num">' + (d ? "✓" : M.arNum(x.n)) + "</div>" +
          '<div class="grow"><h4>' + esc(x.title) + "</h4></div>" +
          (x.n === l.n ? '<span class="pill acc">بتشوفه دلوقتي</span>' : (x.videoId ? "" : '<span class="pill warn">قيد الرفع</span>')) +
          "</div>";
      }).join("") + "</div>";
    return html;
  }

  /* ---------- المكتبة ---------- */
  function viewLibrary() {
    var rows = [
      { id: "library", t: "كتب وقوانين", s: "مراجع وPDF", ico: "▤" },
      { id: "handouts", t: "الملازم", s: "ملازم ومراجعات", ico: "✎" },
      { id: "exams", t: "الاختبارات", s: "بنوك أسئلة وامتحانات", ico: "✓" }
    ];
    return '<div class="sec" style="margin-top:10px"><div class="sec-head"><h2>المكتبة</h2></div>' +
      '<div class="ch-list">' + rows.map(function (r) {
        return '<a class="ch-row" href="#/section/' + r.id + '">' +
          '<span class="ci">' + r.ico + "</span>" +
          '<div class="grow"><b>' + esc(r.t) + "</b><span>" + esc(r.s) + "</span></div>" +
          '<span class="pill">افتح</span></a>';
      }).join("") + "</div>" +
      '<div class="sec"><div class="card" style="padding:14px"><p class="tiny muted" style="margin:0">' +
      "الأقسام دي بتتجهز. الاختبارات بقت جوه المكتبة زي ما طلبت.</p></div></div>" +
      '<div class="sec"><div class="sec-head"><h2>الفيديوهات والكورسات</h2>' +
      '<a class="more" href="#/courses">الكل</a></div>' +
      '<a class="ch-row" href="#/courses"><span class="ci">▶</span>' +
      '<div class="grow"><b>الكورسات</b><span>' + M.arNum(videoCount()) + " فيديو في 3 كورسات</span></div>" +
      '<span class="pill">افتح</span></a></div>';
  }

  /* ---------- الشات ---------- */
  function viewChat() {
    return '<div class="sec" style="margin-top:10px"><div class="sec-head"><h2>الشات</h2></div>' +
      '<div class="empty-card"><div class="eico">◌</div><b>الشات بيتجهز</b>' +
      "<p>هنا هتلاقي محادثاتك مع المستشار وفريق المنصة، وردود على أسئلتك في الدروس.</p>" +
      '<p style="margin-top:10px;color:var(--txt);opacity:.75">مفيش محادثات لسه — مش هنحط محادثات وهمية.</p></div></div>';
  }

  /* ---------- المستشار AI ---------- */
  function viewAi() {
    return '<div class="sec" style="margin-top:10px"><div class="sec-head"><h2>المستشار AI</h2></div>' +
      '<div class="empty-card"><div class="eico">✦</div><b>المساعد بيتجهز</b>' +
      "<p>مساعد يجاوب من محتوى الكورسات والملازم، مش من الإنترنت. هيتفتح أول ما المحتوى يبقى جاهز.</p>" +
      '<p style="margin-top:10px;color:var(--txt);opacity:.75">مش هجاوب من فراغ — لما يتفتح هتلاقي إجابة من درس موجود.</p></div></div>';
  }

  /* ---------- البحث ---------- */
  var searchQ = "";
  function viewSearch() {
    return '<div class="sec" style="margin-top:10px"><div class="sec-head"><h2>البحث</h2></div>' +
      '<div class="search">' + ic("search") +
      '<input id="sq" type="search" placeholder="دوّر على كورس أو درس" value="' + esc(searchQ) + '"></div>' +
      '<div id="sres" style="margin-top:14px"></div></div>';
  }
  function renderSearch() {
    var box = document.getElementById("sres");
    if (!box) return;
    var q = searchQ.trim().toLowerCase();
    if (!q) {
      box.innerHTML = '<p class="hint">اكتب اسم كورس أو درس. البحث بيشتغل على محتوى المنصة بس.</p>';
      return;
    }
    var hits = [];
    D.courses.forEach(function (c) {
      if ((c.title + " " + c.subtitle + " " + c.subject).toLowerCase().indexOf(q) > -1) {
        hits.push('<a class="srow" href="#/course/' + c.id + '">' +
          '<div class="sthumb" style="background:linear-gradient(135deg,' + c.color[0] + "," + c.color[1] + ')">' + c.glyph + "</div>" +
          '<div class="grow"><b>' + esc(c.title) + "</b><span>كورس · " + M.arNum(c.lessons.length) + " درس</span></div></a>");
      }
      c.lessons.forEach(function (l) {
        if (l.title.toLowerCase().indexOf(q) > -1) {
          var thumb = l.videoId
            ? '<div class="sthumb"><img src="https://i.ytimg.com/vi/' + l.videoId + '/mqdefault.jpg" alt="" loading="lazy"></div>'
            : '<div class="sthumb" style="background:linear-gradient(135deg,' + c.color[0] + "," + c.color[1] + ')">' + c.glyph + "</div>";
          hits.push('<a class="srow" href="#/lesson/' + c.id + "/" + l.n + '">' + thumb +
            '<div class="grow"><b>' + esc(l.title) + "</b><span>" + esc(c.subject) + " · الدرس " + M.arNum(l.n) + "</span></div></a>");
        }
      });
    });
    box.innerHTML = hits.length ? hits.join("") : '<div class="list-empty">مفيش نتائج لـ «' + esc(searchQ) + "».</div>";
  }

  /* ---------- الإشعارات ---------- */
  function viewNotifications() {
    var u = M.user();
    var items = [];
    if (u) {
      M.myCerts().forEach(function (c) {
        items.push({ t: "شهادتك جاهزة", d: c.courseTitle + " · " + c.code, at: c.issuedAt });
      });
    }
    return '<div class="sec" style="margin-top:10px"><div class="sec-head"><h2>الإشعارات</h2></div>' +
      (items.length ? items.map(function (i) {
        return '<div class="ch-row" style="margin-bottom:9px"><span class="ci">✓</span>' +
          '<div class="grow"><b>' + esc(i.t) + "</b><span>" + esc(i.d) + "</span></div>" +
          '<span class="tiny muted">' + esc(M.fmtDate(i.at)) + "</span></div>";
      }).join("")
        : '<div class="empty-card"><div class="eico">🔔</div><b>مفيش إشعارات</b>' +
          "<p>هتلاقي هنا إشعارات الشهادات والدروس الجديدة أول ما تبقى فيه.</p></div>") + "</div>";
  }


  /* ---------- أسئلة آخر الفيديو ---------- */
  var ytPlayer = null, ytLoading = false, quizLesson = null;

  function loadYT(cb) {
    if (window.YT && window.YT.Player) { cb(); return; }
    if (ytLoading) { setTimeout(function () { loadYT(cb); }, 200); return; }
    ytLoading = true;
    var tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    window.onYouTubeIframeAPIReady = function () { cb(); };
    document.head.appendChild(tag);
  }

  function bootPlayer() {
    var host = document.getElementById("yt-host");
    var r = parseHash();
    if (!host || r.name !== "lesson") return;
    var c = M.course(r.parts[0]);
    if (!c) return;
    var l = null;
    c.lessons.forEach(function (x) { if (x.n === Number(r.parts[1])) l = x; });
    if (!l || !l.videoId) return;
    quizLesson = { course: c, lesson: l };
    loadYT(function () {
      ytPlayer = new YT.Player("yt-host", {
        videoId: l.videoId,
        playerVars: { rel: 0, modestbranding: 1, playsinline: 1, autoplay: 1 },
        events: {
          onStateChange: function (e) {
            if (e.data === 0) openQuiz();
          }
        }
      });
    });
  }

  function questionsFor(courseId, n) {
    var c = M.course(courseId);
    if (!c) return [];
    var l = null;
    c.lessons.forEach(function (x) { if (x.n === n) l = x; });
    return (l && l.quiz) || [];
  }

  var quizState = null;

  function openQuiz() {
    if (!quizLesson) return;
    var qs = questionsFor(quizLesson.course.id, quizLesson.lesson.n);
    if (!qs.length) {
      sheet('<h3>خلص الدرس</h3>' +
        '<p class="tiny muted" style="margin:0 0 12px">مفيش أسئلة على الدرس ده لسه. أول ما المستشار يكتب أسئلته هتظهر هنا بعد الفيديو على طول.</p>' +
        '<button class="btn" data-action="mark-after-quiz">علّم الدرس كمخلص</button>' +
        '<button class="btn ghost" data-action="close-sheet" style="margin-top:8px">إغلاق</button>');
      return;
    }
    quizState = { qs: qs, i: 0, answers: [] };
    renderQuiz();
  }

  function renderQuiz() {
    var q = quizState.qs[quizState.i];
    var html = '<h3>سؤال ' + M.arNum(quizState.i + 1) + " من " + M.arNum(quizState.qs.length) + "</h3>" +
      '<p style="font-size:14px;font-weight:700;margin:0 0 12px">' + esc(q.q) + "</p>";
    q.options.forEach(function (opt, idx) {
      html += '<button class="opt" data-action="quiz-answer" data-v="' + idx + '">' + esc(opt) + "</button>";
    });
    sheet(html);
  }

  function answerQuiz(idx) {
    quizState.answers.push(idx);
    quizState.i++;
    if (quizState.i < quizState.qs.length) { renderQuiz(); return; }
    var score = 0;
    quizState.qs.forEach(function (q, i) { if (quizState.answers[i] === q.a) score++; });
    M.updateUser(function (u) {
      u.quizzes = u.quizzes || {};
      u.quizzes[quizLesson.course.id] = u.quizzes[quizLesson.course.id] || {};
      u.quizzes[quizLesson.course.id][quizLesson.lesson.n] = {
        score: score, total: quizState.qs.length, at: M.nowISO()
      };
      if (score === quizState.qs.length) u.points = (u.points || 0) + 20;
    });
    sheet('<h3>نتيجتك</h3>' +
      '<div style="text-align:center;padding:10px 0 4px"><div style="font-size:34px;font-weight:800;color:var(--acc)">' +
      M.arNum(score) + " / " + M.arNum(quizState.qs.length) + "</div>" +
      '<p class="tiny muted" style="margin:6px 0 0">' + (score === quizState.qs.length ? "كامل — تمام" : "راجع الدرس تاني لو حبيت") + "</p></div>" +
      '<button class="btn" data-action="mark-after-quiz">علّم الدرس كمخلص</button>' +
      '<button class="btn ghost" data-action="close-sheet" style="margin-top:8px">إغلاق</button>');
  }

  /* ---------- التوجيه ---------- */
  function parseHash() {
    var h = (location.hash || "#/home").replace(/^#\/?/, "");
    var qs = "";
    var qi = h.indexOf("?");
    if (qi > -1) { qs = h.slice(qi + 1); h = h.slice(0, qi); }
    var parts = h.split("/");
    var name = parts[0] || "home";
    var query = {};
    if (qs) qs.split("&").forEach(function (kv) {
      if (!kv) return;
      var p = kv.split("=");
      query[p[0]] = decodeURIComponent(p[1] || "");
    });
    return { name: name, parts: parts.slice(1), query: query };
  }

  function route() {
    var r = parseHash();
    var html = "";
    if (r.name === "home") html = viewHome();
    else if (r.name === "courses") html = viewCourses();
    else if (r.name === "course") html = viewCourse(r.parts[0]);
    else if (r.name === "lesson") html = viewLesson(r.parts[0], r.parts[1]);
    else if (r.name === "section") html = viewSection(r.parts[0]);
    else if (r.name === "library") html = viewLibrary();
    else if (r.name === "chat") html = viewChat();
    else if (r.name === "ai") html = viewAi();
    else if (r.name === "search") html = viewSearch();
    else if (r.name === "notifications") html = viewNotifications();
    else if (r.name === "settings") html = viewSettings();
    else if (r.name === "about") html = viewAbout();
    else if (r.name === "legal") html = viewLegal(r.parts[0]);
    else if (r.name === "info") html = viewInfo(r.parts[0]);
    else if (window.MST_UI2 && window.MST_UI2.route) html = window.MST_UI2.route(r);
    else html = viewHome();

    app.innerHTML = html;
    renderTop(r);
    window.scrollTo(0, 0);
    if (r.name === "search") renderSearch();
    if (r.name === "lesson") setTimeout(bootPlayer, 60);
    if (window.MST_UI2 && window.MST_UI2.afterRoute) window.MST_UI2.afterRoute(r);
  }

  /* ---------- الأحداث ---------- */
  function bind() {
    document.addEventListener("click", function (e) {
      var t = e.target.closest("[data-action]");
      if (!t) return;
      var a = t.getAttribute("data-action");

      if (a === "theme") {
        var st = M.state();
        st.theme = st.theme === "light" ? "dark" : "light";
        document.documentElement.setAttribute("data-theme", st.theme);
        M.save(); renderTop(parseHash()); return;
      }
      if (a === "hide-ad") { M.state().adsHidden = true; M.save(); route(); return; }
      if (a === "quiz-answer") { answerQuiz(Number(t.getAttribute("data-v"))); return; }
      if (a === "mark-after-quiz") {
        if (quizLesson) { M.setDone(quizLesson.course.id, quizLesson.lesson.n, true); M.setLast(quizLesson.course.id, quizLesson.lesson.n); }
        closeSheet(); toast("تمام، الدرس اتسجل كمخلص"); route(); return;
      }
      if (a === "feed-filter") { feedFilter = t.getAttribute("data-v"); route(); return; }
      if (a === "more") { moreSheet(); return; }
      if (a === "share-app") { shareApp(); return; }
      if (a === "rate-app") { rateApp(); return; }
      if (a === "pref-notify") {
        var st1 = M.state(); st1.prefs = st1.prefs || { notify: true, font: 100, lang: "ar" };
        st1.prefs.notify = !st1.prefs.notify; M.save(); route();
        toast(st1.prefs.notify ? "الإشعارات شغالة" : "الإشعارات مقفولة"); return;
      }
      if (a === "pref-theme") {
        var st2 = M.state(); st2.theme = st2.theme === "light" ? "dark" : "light";
        document.documentElement.setAttribute("data-theme", st2.theme); M.save(); route(); return;
      }
      if (a === "pref-font") {
        var st3 = M.state(); st3.prefs = st3.prefs || { notify: true, font: 100, lang: "ar" };
        st3.prefs.font = Number(t.getAttribute("data-v")); M.save(); applyPrefs(); route(); return;
      }
      if (a === "clear-cache") {
        var st4 = M.state(); delete st4.adsHidden; M.save();
        try { localStorage.removeItem("mst.searchCache"); } catch (e) {}
        toast("اتمسح الكاش — حساباتك وتقدمك زي ما هم"); route(); return;
      }
      if (a === "close-sheet") { closeSheet(); return; }
      if (a === "filter") { filter = t.getAttribute("data-v"); route(); return; }
      if (a === "play") { playing[t.getAttribute("data-vid")] = true; route(); return; }
      if (a === "open-lesson") {
        location.hash = "#/lesson/" + t.getAttribute("data-c") + "/" + t.getAttribute("data-n"); return;
      }
      if (a === "toggle-done") {
        if (!M.user()) { location.hash = "#/auth"; return; }
        var cid = t.getAttribute("data-c"), n = Number(t.getAttribute("data-n"));
        var u = M.user();
        var cur = !!(u.done[cid] && u.done[cid][n]);
        M.setDone(cid, n, !cur);
        M.setLast(cid, n);
        toast(!cur ? "تمام، الدرس اتسجل كمخلص" : "شيلنا العلامة");
        route(); return;
      }
      if (a === "like") {
        if (!M.user()) { location.hash = "#/auth"; return; }
        M.setLike(t.getAttribute("data-c"), Number(t.getAttribute("data-v")));
        route(); return;
      }
      if (a === "share") { shareCourse(t.getAttribute("data-c")); return; }
      if (a === "share-lesson") {
        var sc = M.course(t.getAttribute("data-c"));
        var sn = Number(t.getAttribute("data-n"));
        var sl = null;
        sc.lessons.forEach(function (x) { if (x.n === sn) sl = x; });
        var txt = (sl ? sl.title : sc.title) + " — " + sc.title + " · منصة المستشار";
        var link = M.brand.site + "/lesson/" + sc.id + "/" + sn;
        if (navigator.share) { navigator.share({ title: sl ? sl.title : sc.title, text: txt, url: link }).catch(function () { }); return; }
        if (navigator.clipboard) { navigator.clipboard.writeText(txt + "\n" + link).then(function () { toast("اتنسخ اللينك"); }); return; }
        toast(link);
        return;
      }
      if (a === "issue-cert" && window.MST_UI2) { window.MST_UI2.issue(t.getAttribute("data-c")); return; }
      if (a === "cert-view" && window.MST_UI2) { window.MST_UI2.view(t.getAttribute("data-code")); return; }
      if (window.MST_UI2 && window.MST_UI2.action && window.MST_UI2.action(a, t, e)) return;
    });

    document.addEventListener("input", function (e) {
      if (e.target.id === "sq") { searchQ = e.target.value; renderSearch(); return; }
      if (e.target.id === "q") { q = e.target.value; route(); var el = document.getElementById("q"); if (el) { el.focus(); el.setSelectionRange(q.length, q.length); } }
    });
    document.addEventListener("change", function (e) {
      if (e.target.id === "note") {
        M.setNote(e.target.getAttribute("data-c"), Number(e.target.getAttribute("data-n")), e.target.value);
      }
    });
    document.addEventListener("click", function (e) {
      var ext = e.target.closest("[data-ext]");
      if (ext) {
        var url = ext.getAttribute("href");
        if (window.AndroidApp && window.AndroidApp.openExternal) { e.preventDefault(); window.AndroidApp.openExternal(url); }
        else if (window.desktop && window.desktop.openExternal) { e.preventDefault(); window.desktop.openExternal(url); }
      }
    });
    window.addEventListener("hashchange", route);
    window.addEventListener("scroll", function () {
      topbar.classList.toggle("scrolled", window.scrollY > 6);
    }, { passive: true });
  }

  function shareCourse(cid) {
    var c = M.course(cid);
    var text = c.title + " — منصة المستشار التعليمية";
    var url = M.brand.site + "/course/" + c.id;
    if (navigator.share) {
      navigator.share({ title: c.title, text: text, url: url }).catch(function () {});
      return;
    }
    if (window.AndroidApp && window.AndroidApp.share) { window.AndroidApp.share(text + "\n" + url); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text + "\n" + url).then(function () { toast("اتنسخ اللينك"); }).catch(function () { toast(url); });
      return;
    }
    toast(url);
  }

  function applyPrefs() {
    var st = M.state();
    var f = (st.prefs && st.prefs.font) || 100;
    document.documentElement.style.setProperty("--read-scale", (f / 100).toFixed(2));
  }

  /* ---------- التشغيل ---------- */
  window.MST_QUIZ = { open: function () { openQuiz(); } };
  window.MST_UI = {
    toast: toast, sheet: sheet, closeSheet: closeSheet, ic: ic, route: route,
    parseHash: parseHash, setFilter: function (f) { filter = f; }, adBanner: adBanner
  };
  window.MST_SHARE = shareCourse;

  document.addEventListener("DOMContentLoaded", function () {
    app = document.getElementById("app");
    topbar = document.getElementById("topbar");
    nav = document.getElementById("nav");
    toastEl = document.getElementById("toast");
    sheetEl = document.getElementById("sheet");
    var st = M.load();
    document.documentElement.setAttribute("data-theme", st.theme || "dark");
    // روابط المحتوى العميقة: /lesson/<courseId>/<n> و /course/<courseId>
    if (!location.hash) {
      var deep = (location.pathname || "").match(/^\/(lesson|course)\/([A-Za-z0-9_-]+)(?:\/(\d+))?\/?$/);
      if (deep) {
        if (deep[1] === "lesson" && deep[3]) location.hash = "#/lesson/" + deep[2] + "/" + deep[3];
        else if (deep[1] === "course") location.hash = "#/course/" + deep[2];
      }
    }
    if (!location.hash) location.hash = "#/home";
    bind();
    applyPrefs();
    route();
    document.body.classList.add("ready");
  });
})();
