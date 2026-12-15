/* ============================================================
   المستشار — الإعلانات
   (١) مساحة إعلانية جاهزة: بانر + بيني، مفتاح واحد يشغّل ويقفل.
   (٢) إعلان راعي مباشر (صورة + لينك) من لوحة الأدمن، من غير جوجل.
   (٣) AdMob: مفتاح + وحدتين في الإعدادات. دالة واحدة للتركيب لما الحساب يبقى موجود.
       مفيش أي SDK متضمّن دلوقتي — عشان كده مفيش مفاتيح ولا حسابات مطلوبة.
   ============================================================ */
(function () {
  "use strict";
  var M = window.MST;

  var ADMOB = {
    enabled: false,      // يتحول true من الإعدادات
    appKey: "",          // ca-app-pub-xxxxxxxx~yyyyyyyy
    bannerUnit: "",      // ca-app-pub-xxxxxxxx/zzzzzzzz
    interstitialUnit: ""
  };

  var lessonOpens = 0;

  function adsCfg() {
    var s = M.state();
    s.settings.ads = s.settings.ads || {};
    return s.settings.ads;
  }

  /* نقطة التركيب الوحيدة لـ AdMob.
     لما يبقى عند أحمد حساب AdMob:
     1) ضيف سكربت AdMob في index.html (أو حزمة @capacitor-community/admob لو غلاف).
     2) املأ ADMOB من الإعدادات.
     3) نفّذ الجسم ده. باقي التطبيق مش هيتغير. */
  function initAdMob() {
    if (!ADMOB.enabled || !ADMOB.appKey) return false;
    /* مثال:
       admob.initialize(ADMOB.appKey);
       admob.BannerAd({ adId: ADMOB.bannerUnit, position: 'bottom' }).show(); */
    return false;
  }

  function showInterstitial() {
    var ad = adsCfg();
    var inter = ad.interstitial || {};
    if (!ad.enabled || !inter.enabled || !inter.title) return false;
    if (ADMOB.enabled && ADMOB.interstitialUnit) {
      /* admob.InterstitialAd({ adId: ADMOB.interstitialUnit }).show(); */
    }
    var host = document.getElementById("sheet");
    if (!host) return false;
    host.innerHTML =
      '<div class="sheet" style="text-align:center">' +
      '<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">' +
      '<span class="pill">إعلان</span><span class="grow"></span>' +
      '<button class="x" data-action="close-sheet" style="font-size:20px;color:var(--mut)">×</button></div>' +
      (inter.image ? '<img src="' + inter.image + '" style="width:100%;border-radius:14px;margin-bottom:10px" alt="">' : "") +
      '<h3 style="margin:0 0 6px">' + (inter.title || "") + "</h3>" +
      '<p class="tiny muted" style="margin:0 0 14px">' + (inter.body || "") + "</p>" +
      (inter.cta ? '<a class="btn" href="' + (inter.link || "#") + '" data-ext="1" data-action="close-sheet">' + inter.cta + "</a>" : "") +
      "</div>";
    host.hidden = false;
    host.onclick = function (e) { if (e.target === host) host.hidden = true; };
    return true;
  }

  function maybeInterstitial() {
    lessonOpens++;
    if (lessonOpens % 3 !== 0) return;
    showInterstitial();
  }

  window.MST_ADS = {
    config: function () { return adsCfg(); },
    admob: ADMOB,
    initAdMob: initAdMob,
    showInterstitial: showInterstitial,
    maybeInterstitial: maybeInterstitial
  };
})();
