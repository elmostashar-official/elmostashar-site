/* صفحة اختبار القانون الجنائي.
   كل الأسئلة في ملف واحد: /quiz/criminal-law.json (المصدر: src/quiz/criminal-law.json).
   تحديث البنك = تعديل الملف ده بس؛ الصفحة بتقرا العدد والأقسام منه. */
(function () {
  'use strict';
  var DATA = '/quiz/criminal-law.json';
  var app = document.getElementById('app');
  var toast = document.getElementById('toast');
  var bank = null, sec = 'all', list = [], i = 0, right = 0, picks = [];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function track(name, params) {
    try { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); } catch (e) {}
  }
  function say(msg) {
    if (!toast) return;
    toast.textContent = msg; toast.className = 'toast on';
    setTimeout(function () { toast.className = 'toast'; }, 1800);
  }
  function sections() {
    var m = bank.meta && bank.meta.sections ? bank.meta.sections.slice() : [];
    bank.questions.forEach(function (q) { if (q.section && m.indexOf(q.section) < 0) m.push(q.section); });
    return m;
  }
  function countIn(s) {
    return bank.questions.filter(function (q) { return s === 'all' || q.section === s; }).length;
  }

  function renderHero() {
    var total = bank.questions.length;
    var chips = '<span class="chip">كل الأسئلة: <b>' + total + '</b></span>' +
      sections().map(function (s) { return '<span class="chip">' + esc(s) + ': <b>' + countIn(s) + '</b></span>'; }).join('');
    var tabs = '<button class="chip" data-sec="all" aria-pressed="' + (sec === 'all') + '">كل الأسئلة (' + total + ')</button>' +
      sections().map(function (s) {
        return '<button class="chip" data-sec="' + esc(s) + '" aria-pressed="' + (sec === s) + '">' + esc(s) + ' (' + countIn(s) + ')</button>';
      }).join('');
    app.innerHTML =
      '<div class="card hero">' +
        '<h1>اختبار ' + esc(bank.meta && bank.meta.title ? bank.meta.title : 'القانون الجنائي') + '</h1>' +
        '<p>أسئلة اختيار من متعدد بنفس ترتيب المنهج. اختر القسم أو ابدأ بكل الأسئلة، وهتشوف التصحيح والشرح بعد كل سؤال على طول.</p>' +
        '<div class="chips">' + chips + '</div>' +
      '</div>' +
      '<div class="section-title">اختار القسم</div>' +
      '<div class="chips" id="tabs" style="justify-content:flex-start">' + tabs + '</div>' +
      '<div style="margin-top:18px"><button class="btn primary" id="start">ابدأ الاختبار</button> ' +
        '<a class="btn ghost" href="/quiz/labor-union-law">اختبار قانون العمل</a></div>' +
      '<p class="note" style="margin-top:16px">الشرح من الكتاب المقرر، ورقم الصفحة مكتوب مع كل سؤال. ترتيب الأسئلة بيتغير كل مرة تبدأ فيها.</p>';
    var tb = document.getElementById('tabs');
    tb.addEventListener('click', function (e) {
      var b = e.target.closest('[data-sec]'); if (!b) return;
      sec = b.getAttribute('data-sec');
      Array.prototype.forEach.call(tb.querySelectorAll('[data-sec]'), function (x) {
        x.setAttribute('aria-pressed', String(x === b));
      });
    });
    document.getElementById('start').addEventListener('click', function () { start(); });
  }

  function shuffle(a) {
    for (var k = a.length - 1; k > 0; k--) {
      var j = Math.floor(Math.random() * (k + 1)), t = a[k]; a[k] = a[j]; a[j] = t;
    }
    return a;
  }
  function start() {
    list = shuffle(bank.questions.filter(function (q) { return sec === 'all' || q.section === sec; }));
    if (!list.length) { say('مفيش أسئلة في القسم ده'); return; }
    i = 0; right = 0; picks = [];
    track('quiz_start', { subject: 'criminal-law', section: sec, questions: list.length });
    renderQuestion();
  }

  function renderQuestion() {
    var q = list[i];
    var opts = q.options.map(function (o, k) {
      return '<button class="pick" data-k="' + k + '" style="display:block;width:100%;text-align:right;font-family:inherit;font-size:15px;cursor:pointer">' +
        '<b style="color:var(--burgundy)">' + (k + 1) + '.</b> ' + esc(o) + '</button>';
    }).join('');
    app.innerHTML =
      '<div class="bar"><div class="inner">' +
        '<span class="mini">سؤال ' + (i + 1) + ' من ' + list.length + '</span>' +
        '<span class="mini">صح ' + right + '</span>' +
        '<span class="who">' + esc(q.section || '') + '</span>' +
        '<span class="spacer"></span>' +
        '<span class="mini" id="score">' + Math.round(right / (i || 1) * 100) + '%</span>' +
      '</div></div>' +
      '<div class="card q" style="margin-top:16px">' +
        '<div class="head"><span class="pill">' + esc(q.section || '') + '</span>' +
          '<span class="pill">' + (q.source_page ? 'صفحة ' + esc(q.source_page) : '') + '</span></div>' +
        '<h3>' + esc(q.question) + '</h3>' +
        '<div id="opts" style="display:grid;gap:10px;margin-top:10px">' + opts + '</div>' +
        '<div id="fb"></div>' +
      '</div>';
    document.getElementById('opts').addEventListener('click', function (e) {
      var b = e.target.closest('[data-k]'); if (!b || b.disabled) return;
      answer(Number(b.getAttribute('data-k')));
    });
  }

  function answer(k) {
    var q = list[i], ok = k === q.correct_index;
    if (ok) right++;
    picks.push({ q: q, k: k, ok: ok });
    var btns = document.querySelectorAll('#opts [data-k]');
    Array.prototype.forEach.call(btns, function (b) {
      b.disabled = true; b.style.cursor = 'default';
      var kk = Number(b.getAttribute('data-k'));
      if (kk === q.correct_index) { b.style.borderColor = 'var(--green)'; b.style.background = 'var(--green-soft)'; b.style.borderStyle = 'solid'; }
      if (kk === k && !ok) { b.style.borderColor = 'var(--burgundy)'; b.style.background = 'var(--red-soft)'; b.style.borderStyle = 'solid'; }
    });
    var fb = document.getElementById('fb');
    fb.innerHTML = '<div style="margin-top:14px">' +
      '<div class="el ' + (ok ? 'ok' : 'miss') + '"><span class="mk">' + (ok ? '✓' : '✗') + '</span><span>' +
        (ok ? 'إجابة صحيحة.' : 'الإجابة الصح: ' + esc(q.options[q.correct_index])) + '</span></div>' +
      (q.explanation ? '<div class="idea" style="margin-top:8px"><b>الشرح:</b> ' + esc(q.explanation) + '</div>' : '') +
      (q.source ? '<p class="note" style="margin-top:8px">' + esc(q.source) + '</p>' : '') +
      '<div style="margin-top:12px"><button class="btn primary" id="next">' + (i + 1 < list.length ? 'السؤال التالي' : 'النتيجة') + '</button></div>' +
      '</div>';
    document.getElementById('next').addEventListener('click', function () {
      if (i + 1 < list.length) { i++; renderQuestion(); window.scrollTo(0, 0); }
      else finish();
    });
    var sc = document.getElementById('score');
    if (sc) sc.textContent = Math.round(right / (i + 1) * 100) + '%';
  }

  function finish() {
    var total = list.length, pct = Math.round(right / total * 100);
    var grade = pct >= 85 ? ['g-exc', 'امتياز'] : pct >= 75 ? ['g-vg', 'جيد جدًا'] : pct >= 65 ? ['g-g', 'جيد'] : pct >= 50 ? ['g-g', 'مقبول'] : ['g-w', 'محتاج مراجعة'];
    var wrong = picks.filter(function (p) { return !p.ok; });
    var review = wrong.length ? '<div class="section-title">الأسئلة اللي غلطت فيها</div>' + wrong.map(function (p) {
      return '<div class="card q" style="margin-bottom:10px"><h3 style="font-size:15px">' + esc(p.q.question) + '</h3>' +
        '<div class="el miss"><span class="mk">✗</span><span>إجابتك: ' + esc(p.q.options[p.k]) + '</span></div>' +
        '<div class="el ok"><span class="mk">✓</span><span>الصح: ' + esc(p.q.options[p.q.correct_index]) + '</span></div>' +
        (p.q.explanation ? '<div class="idea" style="margin-top:8px">' + esc(p.q.explanation) + '</div>' : '') +
        '</div>';
    }).join('') : '<p class="note">مفيش ولا غلطة. جرّب قسم تاني.</p>';
    app.innerHTML =
      '<div class="score-hero" style="margin-top:18px">' +
        '<div class="num">' + right + ' / ' + total + '</div>' +
        '<div class="of">' + pct + '% · ' + esc(sec === 'all' ? 'كل الأسئلة' : sec) + '</div>' +
        '<div class="grade ' + grade[0] + '">' + grade[1] + '</div>' +
      '</div>' +
      '<div class="kpis"><div class="kpi"><b>' + right + '</b><span>صح</span></div>' +
        '<div class="kpi"><b>' + (total - right) + '</b><span>غلط</span></div>' +
        '<div class="kpi"><b>' + pct + '%</b><span>النسبة</span></div>' +
        '<div class="kpi"><b>' + total + '</b><span>أسئلة</span></div></div>' +
      '<div style="margin-top:16px"><button class="btn primary" id="again">اختبار تاني</button> ' +
        '<a class="btn ghost" href="/quiz/labor-union-law">اختبار قانون العمل</a></div>' +
      review;
    document.getElementById('again').addEventListener('click', function () { renderHero(); window.scrollTo(0, 0); });
    track('quiz_complete', { subject: 'criminal-law', section: sec, score: right, total: total, pct: pct });
  }

  fetch(DATA, { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error('bank ' + r.status); return r.json(); })
    .then(function (d) {
      bank = d;
      if (!bank || !bank.questions || !bank.questions.length) throw new Error('empty');
      renderHero();
    })
    .catch(function (e) {
      app.innerHTML = '<div class="card hero"><h1>الاختبار مش متاح دلوقتي</h1><p>حاول تحدّث الصفحة بعد شوية.</p></div>';
      try { console.error(e); } catch (x) {}
    });
})();
