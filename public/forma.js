/* المستشار فورم: form builder, public fill, responses. Supabase tables: forms, form_responses. */
(function () {
  var SB_URL = 'https://przfescoptlniryebjua.supabase.co';
  var SB_KEY = 'sb_publishable_iIsq9-prMkjRPcaB1MerLQ_mwhRbkpP';
  var sb = window.supabase.createClient(SB_URL, SB_KEY);
  var PAGE = window.FORMA_PAGE || 'index';
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function qs(name) {
    var m = new RegExp('[?&]' + name + '=([^&]*)').exec(location.search);
    return m ? decodeURIComponent(m[1]) : null;
  }
  function fillUrl(slug) { return location.origin + '/ar/forma/f/?s=' + encodeURIComponent(slug); }

  var TYPES = [
    ['short', 'نص قصير'], ['long', 'نص طويل'], ['number', 'رقم'], ['email', 'بريد إلكتروني'],
    ['phone', 'رقم تليفون'], ['date', 'تاريخ'], ['radio', 'اختيار واحد'],
    ['check', 'أكتر من اختيار'], ['select', 'قائمة منسدلة']
  ];
  function typeName(t) { for (var i = 0; i < TYPES.length; i++) if (TYPES[i][0] === t) return TYPES[i][1]; return t; }
  function hasOptions(t) { return t === 'radio' || t === 'check' || t === 'select'; }

  async function session() {
    var r = await sb.auth.getSession();
    return r.data && r.data.session ? r.data.session : null;
  }
  async function gateCheck() {
    var s = await session();
    if (!s) { $('#gate').hidden = false; return null; }
    var tier = null;
    try {
      var p = await sb.from('profiles').select('tier').eq('id', s.user.id).maybeSingle();
      tier = p && p.data ? p.data.tier : null;
    } catch (e) { tier = null; }
    if (tier === 'waitlist') { $('#wait').hidden = false; return null; }
    return s;
  }
  function bindGate(onIn) {
    var gf = $('#gate-form'); if (!gf) return;
    gf.addEventListener('submit', async function (ev) {
      ev.preventDefault();
      var em = $('#g-email').value.trim(), pw = $('#g-pw').value, msg = $('#g-msg');
      msg.textContent = 'لحظة…';
      var r = await sb.auth.signInWithPassword({ email: em, password: pw });
      if (r.error) { msg.textContent = 'الدخول مرفوض: ' + (r.error.message === 'Invalid login credentials' ? 'الإيميل أو كلمة المرور مش صح' : r.error.message); return; }
      location.reload();
    });
    var up = $('#g-up');
    if (up) up.addEventListener('click', async function () {
      var em = $('#g-email').value.trim(), pw = $('#g-pw').value, msg = $('#g-msg');
      if (!em || pw.length < 8) { msg.textContent = 'اكتب الإيميل وكلمة مرور ٨ حروف على الأقل، وبعدين دوس حساب جديد.'; return; }
      msg.textContent = 'بنسجّل…';
      var r = await sb.auth.signUp({ email: em, password: pw });
      if (r.error) { msg.textContent = 'التسجيل مرفوض: ' + r.error.message; return; }
      msg.textContent = 'اتسجلت. لو وصلك إيميل تأكيد أكّده، وبعدين ادخل.';
      if (r.data && r.data.session) location.reload();
    });
  }

  /* ---------------- index: landing + my forms ---------------- */
  async function pageIndex() {
    var s = await session();
    if (!s) { $('#anon').hidden = false; $('#anon-in').onclick = function () { $('#gate').hidden = false; $('#anon').hidden = true; window.scrollTo(0, document.body.scrollHeight); }; bindGate(); return; }
    var tier = null;
    try { var p = await sb.from('profiles').select('tier').eq('id', s.user.id).maybeSingle(); tier = p && p.data ? p.data.tier : null; } catch (e) {}
    if (tier === 'waitlist') { $('#wait').hidden = false; return; }
    $('#mine').hidden = false;
    var r = await sb.from('forms').select('*').eq('owner', s.user.id).order('created_at', { ascending: false });
    var forms = r.data || [];
    $('#fempty').hidden = forms.length > 0;
    var host = $('#flist');
    for (var i = 0; i < forms.length; i++) {
      (function (f) {
        var div = document.createElement('div');
        div.className = 'fitem';
        div.innerHTML = '<h3>' + esc(f.title) + '</h3>' +
          '<div class="meta">' + new Date(f.created_at).toLocaleDateString('ar-EG') + ' · <span class="rc">…</span> رد · <span class="pill ' + (f.accepting ? 'on' : 'off') + '">' + (f.accepting ? 'مفتوح' : 'مقفول') + '</span></div>' +
          '<div class="link">' + esc(fillUrl(f.slug)) + '</div>' +
          '<div class="row">' +
          '<button class="btn small" data-a="copy" type="button">نسخ اللينك</button>' +
          '<a class="btn small ghost" href="/ar/forma/f/?s=' + encodeURIComponent(f.slug) + '" target="_blank" rel="noopener">افتح</a>' +
          '<a class="btn small ghost" href="/ar/forma/r/?s=' + encodeURIComponent(f.slug) + '">الردود</a>' +
          '<a class="btn small ghost" href="/ar/forma/build/?s=' + encodeURIComponent(f.slug) + '">تعديل</a>' +
          '<button class="btn small ghost" data-a="toggle" type="button">' + (f.accepting ? 'اقفل' : 'افتح') + '</button>' +
          '<button class="btn small danger" data-a="del" type="button">امسح</button></div>';
        host.appendChild(div);
        sb.from('form_responses').select('id', { count: 'exact', head: true }).eq('form_id', f.id).then(function (c) {
          var el = div.querySelector('.rc'); if (el) el.textContent = (c.count == null ? '0' : c.count);
        });
        div.addEventListener('click', async function (ev) {
          var a = ev.target.getAttribute && ev.target.getAttribute('data-a');
          if (a === 'copy') { try { await navigator.clipboard.writeText(fillUrl(f.slug)); ev.target.textContent = 'اتنسخ'; } catch (e) { prompt('انسخ اللينك:', fillUrl(f.slug)); } }
          if (a === 'toggle') { await sb.from('forms').update({ accepting: !f.accepting }).eq('id', f.id); location.reload(); }
          if (a === 'del') { if (confirm('تمسح النموذج وكل ردوده؟ مفيش رجوع.')) { await sb.from('forms').delete().eq('id', f.id); location.reload(); } }
        });
      })(forms[i]);
    }
  }

  /* ---------------- build: create / edit ---------------- */
  var bFields = [], bSlug = null, bId = null;

  function renderFields() {
    var host = $('#fields');
    host.innerHTML = bFields.map(function (f, i) {
      var opts = hasOptions(f.type) ?
        '<label>الاختيارات (كل اختيار في سطر)<textarea data-k="options" data-i="' + i + '" rows="3">' + esc((f.options || []).join('\n')) + '</textarea></label>' : '';
      return '<div class="field-edit">' +
        '<div class="top"><input type="text" data-k="label" data-i="' + i + '" value="' + esc(f.label) + '" placeholder="نص السؤال">' +
        '<div class="tools">' +
        '<button type="button" data-mv="-1" data-i="' + i + '" title="فوق">↑</button>' +
        '<button type="button" data-mv="1" data-i="' + i + '" title="تحت">↓</button>' +
        '<button type="button" data-rm="' + i + '" title="امسح">✕</button></div></div>' +
        '<div class="row"><select data-k="type" data-i="' + i + '" style="max-width:200px">' +
        TYPES.map(function (t) { return '<option value="' + t[0] + '"' + (f.type === t[0] ? ' selected' : '') + '>' + t[1] + '</option>'; }).join('') +
        '</select><label style="margin:0"><input type="checkbox" data-k="required" data-i="' + i + '"' + (f.required ? ' checked' : '') + ' style="display:inline;width:auto;margin-left:6px">إجباري</label></div>' +
        opts + '</div>';
    }).join('');
  }
  function collect() {
    $$('#fields [data-k]').forEach(function (el) {
      var i = +el.getAttribute('data-i'), k = el.getAttribute('data-k'), f = bFields[i];
      if (!f) return;
      if (k === 'label') f.label = el.value;
      if (k === 'type') { f.type = el.value; }
      if (k === 'required') f.required = el.checked;
      if (k === 'options') f.options = el.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
    });
  }
  async function pageBuild() {
    bindGate();
    var s = await gateCheck();
    if (!s) return;
    $('#app').hidden = false;
    bSlug = qs('s');
    if (bSlug) {
      var r = await sb.from('forms').select('*').eq('slug', bSlug).eq('owner', s.user.id).maybeSingle();
      if (!r.data) { $('#save-msg').textContent = 'النموذج ده مش موجود أو مش بتاعك.'; return; }
      bId = r.data.id;
      $('#b-title').textContent = 'تعديل: ' + r.data.title;
      $('#f-title').value = r.data.title;
      $('#f-desc').value = r.data.description || '';
      bFields = (r.data.fields || []).map(function (f) { return { id: f.id, type: f.type, label: f.label, required: !!f.required, options: f.options || [] }; });
      showShare(bSlug);
    }
    if (!bFields.length) bFields.push({ id: 'q1', type: 'short', label: '', required: false, options: [] });
    renderFields();
    $('#add-f').onclick = function () {
      collect();
      bFields.push({ id: 'q' + Date.now().toString(36), type: 'short', label: '', required: false, options: [] });
      renderFields();
    };
    $('#fields').addEventListener('click', function (ev) {
      var t = ev.target;
      if (t.getAttribute('data-rm') != null) { collect(); bFields.splice(+t.getAttribute('data-rm'), 1); renderFields(); }
      var mv = t.getAttribute('data-mv');
      if (mv != null) {
        collect();
        var i = +t.getAttribute('data-i'), j = i + (+mv);
        if (j >= 0 && j < bFields.length) { var tmp = bFields[i]; bFields[i] = bFields[j]; bFields[j] = tmp; }
        renderFields();
      }
    });
    $('#fields').addEventListener('change', function (ev) {
      if (ev.target.getAttribute('data-k') === 'type') { collect(); renderFields(); }
    });
    $('#save').onclick = async function () {
      collect();
      var msg = $('#save-msg');
      var title = $('#f-title').value.trim();
      if (!title) { msg.textContent = 'اكتب عنوان النموذج الأول.'; return; }
      bFields = bFields.filter(function (f) { return f.label.trim(); });
      if (!bFields.length) { msg.textContent = 'ضيف سؤال واحد على الأقل.'; return; }
      for (var i = 0; i < bFields.length; i++) {
        if (hasOptions(bFields[i].type) && !(bFields[i].options || []).length) { msg.textContent = 'السؤال «' + bFields[i].label + '» محتاج اختيارات.'; return; }
      }
      msg.textContent = 'بيحفظ…';
      var payload = { title: title, description: $('#f-desc').value.trim(), fields: bFields };
      var r;
      if (bId) {
        r = await sb.from('forms').update(payload).eq('id', bId);
      } else {
        var tries = 0;
        while (tries < 4) {
          bSlug = 'f' + Math.random().toString(36).slice(2, 9);
          r = await sb.from('forms').insert(Object.assign({ slug: bSlug, owner: s.user.id }, payload));
          if (!r.error || r.error.code !== '23505') break;
          tries++;
        }
      }
      if (r.error) { msg.textContent = 'الحفظ فشل: ' + r.error.message; return; }
      msg.textContent = 'اتحفظ.';
      showShare(bSlug);
    };
    function showShare(slug) {
      $('#done').hidden = false;
      $('#share-link').textContent = fillUrl(slug);
      $('#open-f').href = fillUrl(slug);
      $('#open-r').href = '/ar/forma/r/?s=' + encodeURIComponent(slug);
      $('#copy').onclick = async function () {
        try { await navigator.clipboard.writeText(fillUrl(slug)); $('#copy').textContent = 'اتنسخ'; } catch (e) { prompt('انسخ اللينك:', fillUrl(slug)); }
      };
    }
  }

  /* ---------------- fill: public ---------------- */
  async function pageFill() {
    var slug = qs('s');
    var r = slug ? await sb.from('forms').select('*').eq('slug', slug).eq('accepting', true).maybeSingle() : { data: null };
    $('#load').hidden = true;
    var form = r && r.data;
    if (!form) { $('#bad').hidden = false; return; }
    $('#wrap').hidden = false;
    document.title = form.title + ' | المستشار فورم';
    $('#ft').textContent = form.title;
    $('#fd').textContent = form.description || '';
    var host = $('#qs');
    host.innerHTML = (form.fields || []).map(function (f, i) {
      var req = f.required ? ' <span class="req">*</span>' : '';
      var input = '';
      if (f.type === 'long') input = '<textarea name="' + esc(f.id) + '"' + (f.required ? ' required' : '') + '></textarea>';
      else if (f.type === 'number') input = '<input type="number" name="' + esc(f.id) + '"' + (f.required ? ' required' : '') + '>';
      else if (f.type === 'email') input = '<input type="email" name="' + esc(f.id) + '" dir="ltr"' + (f.required ? ' required' : '') + '>';
      else if (f.type === 'phone') input = '<input type="tel" name="' + esc(f.id) + '" dir="ltr"' + (f.required ? ' required' : '') + '>';
      else if (f.type === 'date') input = '<input type="date" name="' + esc(f.id) + '"' + (f.required ? ' required' : '') + '>';
      else if (f.type === 'radio') input = (f.options || []).map(function (o, j) {
        return '<label class="choice"><input type="radio" name="' + esc(f.id) + '" value="' + esc(o) + '"' + (f.required ? ' required' : '') + '> ' + esc(o) + '</label>';
      }).join('');
      else if (f.type === 'check') input = (f.options || []).map(function (o, j) {
        return '<label class="choice"><input type="checkbox" name="' + esc(f.id) + '" value="' + esc(o) + '"> ' + esc(o) + '</label>';
      }).join('');
      else if (f.type === 'select') input = '<select name="' + esc(f.id) + '"' + (f.required ? ' required' : '') + '><option value="">اختار…</option>' +
        (f.options || []).map(function (o) { return '<option value="' + esc(o) + '">' + esc(o) + '</option>'; }).join('') + '</select>';
      else input = '<input type="text" name="' + esc(f.id) + '"' + (f.required ? ' required' : '') + '>';
      return '<div class="q"><div class="lab">' + esc(f.label) + req + '</div>' + input + '</div>';
    }).join('');
    $('#theform').addEventListener('submit', async function (ev) {
      ev.preventDefault();
      var err = $('#ferr'); err.textContent = '';
      var answers = {};
      for (var i = 0; i < (form.fields || []).length; i++) {
        var f = form.fields[i];
        if (f.type === 'check') {
          answers[f.id] = $$('#theform [name="' + f.id + '"]:checked').map(function (el) { return el.value; });
          if (f.required && !answers[f.id].length) { err.textContent = 'السؤال «' + f.label + '» إجباري.'; return; }
        } else if (f.type === 'radio') {
          var sel = document.querySelector('#theform [name="' + f.id + '"]:checked');
          answers[f.id] = sel ? sel.value : '';
        } else {
          var el = document.querySelector('#theform [name="' + f.id + '"]');
          answers[f.id] = el ? el.value.trim() : '';
          if (f.required && !answers[f.id]) { err.textContent = 'السؤال «' + f.label + '» إجباري.'; return; }
        }
      }
      var ins = await sb.from('form_responses').insert({ form_id: form.id, answers: answers });
      if (ins.error) { err.textContent = 'الإرسال فشل: ' + ins.error.message; return; }
      $('#wrap').hidden = true;
      $('#thanks').hidden = false;
    });
    $('#again').onclick = function () {
      $('#theform').reset();
      $('#thanks').hidden = true;
      $('#wrap').hidden = false;
      window.scrollTo(0, 0);
    };
  }

  /* ---------------- responses ---------------- */
  async function pageResponses() {
    bindGate();
    var s = await gateCheck();
    if (!s) return;
    var slug = qs('s');
    var r = slug ? await sb.from('forms').select('*').eq('slug', slug).eq('owner', s.user.id).maybeSingle() : { data: null };
    var form = r && r.data;
    if (!form) { $('#app').hidden = false; $('#rt').textContent = 'النموذج مش موجود أو مش بتاعك'; return; }
    $('#app').hidden = false;
    $('#rt').textContent = form.title;
    $('#r-link').textContent = fillUrl(form.slug);
    $('#r-open').href = fillUrl(form.slug);
    var pill = $('#acc-pill'), tog = $('#acc-toggle');
    function paintAcc() {
      pill.textContent = form.accepting ? 'مفتوح' : 'مقفول';
      pill.className = 'pill ' + (form.accepting ? 'on' : 'off');
      tog.textContent = form.accepting ? 'اقفل الاستقبال' : 'افتح الاستقبال';
    }
    paintAcc();
    tog.onclick = async function () {
      var u = await sb.from('forms').update({ accepting: !form.accepting }).eq('id', form.id);
      if (!u.error) { form.accepting = !form.accepting; paintAcc(); }
    };
    $('#r-copy').onclick = async function () {
      try { await navigator.clipboard.writeText(fillUrl(form.slug)); $('#r-copy').textContent = 'اتنسخ'; } catch (e) { prompt('انسخ اللينك:', fillUrl(form.slug)); }
    };
    var rr = await sb.from('form_responses').select('*').eq('form_id', form.id).order('created_at', { ascending: false }).limit(1000);
    var rows = rr.data || [];
    $('#rcount').textContent = rows.length + ' رد';
    var fields = form.fields || [];
    function val(f, a) {
      var v = a ? a[f.id] : null;
      if (v == null || v === '') return '—';
      if (Array.isArray(v)) return v.join('، ');
      return String(v);
    }
    function render() {
      if (!rows.length) { $('#rlist').innerHTML = '<p class="note">لسه مفيش ردود. أول ما حد يملأ النموذج هيظهر هنا.</p>'; return; }
      $('#rlist').innerHTML = '<table class="resp"><thead><tr><th>#</th><th>الوقت</th>' +
        fields.map(function (f) { return '<th>' + esc(f.label) + '</th>'; }).join('') + '<th></th></tr></thead><tbody>' +
        rows.map(function (row, i) {
          return '<tr><td>' + (rows.length - i) + '</td><td>' + new Date(row.created_at).toLocaleString('ar-EG', { dateStyle: 'short', timeStyle: 'short' }) + '</td>' +
            fields.map(function (f) { return '<td>' + esc(val(f, row.answers)) + '</td>'; }).join('') +
            '<td><button class="btn small danger" data-del="' + row.id + '" type="button">✕</button></td></tr>';
        }).join('') + '</tbody></table>';
    }
    render();
    $('#rlist').addEventListener('click', async function (ev) {
      var id = ev.target.getAttribute && ev.target.getAttribute('data-del');
      if (!id) return;
      if (!confirm('تمسح الرد ده؟')) return;
      var d = await sb.from('form_responses').delete().eq('id', +id);
      if (!d.error) { rows = rows.filter(function (x) { return String(x.id) !== String(id); }); $('#rcount').textContent = rows.length + ' رد'; render(); }
    });
    $('#csv').onclick = function () {
      var head = ['#', 'الوقت'].concat(fields.map(function (f) { return f.label; }));
      var lines = [head].concat(rows.map(function (row, i) {
        return [String(rows.length - i), new Date(row.created_at).toLocaleString('ar-EG')].concat(fields.map(function (f) { return val(f, row.answers); }));
      })).map(function (cols) {
        return cols.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(',');
      }).join('\r\n');
      var blob = new Blob(['﻿' + lines], { type: 'text/csv;charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = (form.slug || 'form') + '-responses.csv';
      a.click();
      URL.revokeObjectURL(a.href);
    };
  }

  if (PAGE === 'index') pageIndex();
  else if (PAGE === 'build') pageBuild();
  else if (PAGE === 'fill') pageFill();
  else if (PAGE === 'responses') pageResponses();
})();
