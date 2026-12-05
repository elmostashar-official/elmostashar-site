"""Storefront v1: database-backed books store.

Products live in Firebase Realtime Database (project `elmostashar`), not in the
build: /store/products is the admin record (hidden + published), /store/catalog
is the public projection of published products only, /store/orders holds buyer
orders. Buyers can create an order but never read one; the admin page signs in
with Firebase Auth (email/password) and an email allowlist.

Payment stays manual: the buyer pays by Vodafone Cash or InstaPay after the
order is saved and quotes the order number back to us.
"""
import html, json

E = html.escape

DB = 'https://elmostashar-default-rtdb.firebaseio.com'
API_KEY = 'AIzaSyAv3SHzemlCSlWa8uSFOTBG8vRh4oDecOY'
ADMIN_EMAILS = ['elmostashar.official@gmail.com']

# Payment details shown after an order. PLACEHOLDERS until Ahmed gives the real
# numbers: the buyer-facing confirmation marks them clearly as temporary.
PAY = {
    'vodafone': {'label_ar': 'فودافون كاش', 'label_en': 'Vodafone Cash', 'value': '010XXXXXXXX', 'placeholder': True},
    'instapay': {'label_ar': 'إنستاباي', 'label_en': 'InstaPay', 'value': 'USERNAME@instapay', 'placeholder': True},
}
CONTACT_BOT = 'https://t.me/ElMostasharContact_bot'

T = {
    'ar': {
        'books': 'متجر الكتب',
        'booksintro': 'كتب ومراجع بصيغة PDF، تنزل بعد تأكيد الطلب.',
        'cart': 'السلة',
        'loading': 'بيتم تحميل المنتجات…',
        'empty': 'مفيش كتب منشورة دلوقتي. أول ما ينزل كتاب هيظهر هنا.',
        'error': 'تعذر تحميل المنتجات. جرب تحديث الصفحة.',
        'samplesnote': 'أول ٤ منتجات دي نماذج تجريبية عشان تشوف المتجر شغال — بتتمسح أول ما تضيف كتبك الحقيقية.',
        'paynote': 'الدفع بيتم بعد تأكيد الطلب، وبيانات الدفع بتتبعت مع التأكيد.',
        'preview': 'نسخة معاينة: الطلبات مش مفتوحة للجمهور لسه، والتسجيل متقفل لحد التشغيل الرسمي.',
        'previewblock': 'دي نسخة معاينة — الطلبات مش مفتوحة للجمهور لسه، فالأوردر ماتسجلش. جرب تاني بعد التشغيل الرسمي.',
        'paysoon': 'بيانات الدفع بتتعلن قبل التشغيل الرسمي.',
        'add': 'أضف إلى السلة',
        'added': 'اتضاف ✓',
        'buy': 'اطلب دلوقتي',
        'author': 'الكاتب',
        'price': 'السعر',
        'free': 'مجاني',
        'onrequest': 'السعر عند الطلب',
        'details': 'التفاصيل',
        'about': 'عن الكتاب',
        'back': 'رجوع لمتجر الكتب',
        'notfound': 'المنتج غير موجود أو مش منشور.',
        'sample': 'نموذج تجريبي',
        'cartempty': 'السلة فاضية. اختار كتاب من المتجر وابدأ.',
        'total': 'الإجمالي',
        'remove': 'احذف',
        'name': 'الاسم',
        'phone': 'رقم الموبايل',
        'email': 'الإيميل (اختياري)',
        'gov': 'المحافظة',
        'address': 'العنوان',
        'notes': 'ملاحظات (اختياري)',
        'choosegov': 'اختار المحافظة',
        'send': 'أكد الطلب',
        'sending': 'بيتم تسجيل الطلب…',
        'required': 'املأ الحقول المطلوبة الأول.',
        'badphone': 'رقم الموبايل لازم يكون ١١ رقم ويبدأ بـ 010 أو 011 أو 012 أو 015.',
        'badmail': 'الإيميل مش مكتوب صح.',
        'orderfailed': 'تعذر تسجيل الطلب. جرب تاني.',
        'done_title': 'تم تسجيل طلبك',
        'done_no': 'رقم الطلب',
        'done_next': 'حوّل المبلغ على فودافون كاش أو إنستاباي، وابعتلنا رقم الطلب على تيليجرام، وهنبعتلك الكتاب.',
        'payhead': 'بيانات الدفع',
        'paywarn': 'الأرقام دي مؤقتة للعرض بس — هتتبدل بأرقامك الحقيقية قبل التشغيل.',
        'another': 'اطلب حاجة تانية',
        'ordernote': 'من غير أي دفع أونلاين: الطلب بيتسجل، وإنت بتحوّل بعدها.',
        'checkoutnote': 'بنسجل طلبك وبياناتك عشان نوصلك الكتاب ونأكد الدفع.',
        'badgesample': 'نموذج',
    },
    'en': {
        'books': 'Books store',
        'booksintro': 'Books and study notes as PDF, delivered after the order is confirmed.',
        'cart': 'Cart',
        'loading': 'Loading products…',
        'empty': 'No published books yet. They show up here as soon as one is added.',
        'error': 'Could not load the products. Try refreshing.',
        'samplesnote': 'The first 4 products are clearly-labelled samples, so you can see the store working. They go away when your real books are added.',
        'paynote': 'Payment happens after the order is confirmed, and the payment details come with the confirmation.',
        'preview': 'Preview build: ordering is not open to the public yet, and submission is closed until launch.',
        'previewblock': 'This is a preview: ordering is not open to the public yet, so the order was not saved. Try again after launch.',
        'paysoon': 'Payment details will be announced before launch.',
        'add': 'Add to cart',
        'added': 'Added ✓',
        'buy': 'Order now',
        'author': 'Author',
        'price': 'Price',
        'free': 'Free',
        'onrequest': 'Price on request',
        'details': 'Details',
        'about': 'About the book',
        'back': 'Back to the books store',
        'notfound': 'This product does not exist or is not published.',
        'sample': 'Sample product',
        'cartempty': 'Your cart is empty. Pick a book from the store.',
        'total': 'Total',
        'remove': 'Remove',
        'name': 'Name',
        'phone': 'Mobile number',
        'email': 'Email (optional)',
        'gov': 'Governorate',
        'address': 'Address',
        'notes': 'Notes (optional)',
        'choosegov': 'Choose a governorate',
        'send': 'Place the order',
        'sending': 'Saving your order…',
        'required': 'Fill the required fields first.',
        'badphone': 'The mobile number must be 11 digits starting with 010, 011, 012 or 015.',
        'badmail': 'That email address is not valid.',
        'orderfailed': 'Could not save the order. Please try again.',
        'done_title': 'Your order is saved',
        'done_no': 'Order number',
        'done_next': 'Transfer the amount by Vodafone Cash or InstaPay, then send us the order number on Telegram and we will send the book.',
        'payhead': 'Payment details',
        'paywarn': 'These details are temporary placeholders and will be replaced with the real numbers before launch.',
        'another': 'Order something else',
        'ordernote': 'No online payment: the order is saved and you transfer afterwards.',
        'checkoutnote': 'We save your order and details so we can send the book and confirm the payment.',
        'badgesample': 'Sample',
    },
}

GOVS = ['القاهرة', 'الجيزة', 'الإسكندرية', 'الدقهلية', 'الشرقية', 'المنوفية', 'القليوبية', 'البحيرة',
        'الغربية', 'بورسعيد', 'دمياط', 'الإسماعيلية', 'السويس', 'كفر الشيخ', 'الفيوم', 'بني سويف',
        'المنيا', 'أسيوط', 'سوهاج', 'قنا', 'الأقصر', 'أسوان', 'البحر الأحمر', 'الوادي الجديد',
        'مطروح', 'شمال سيناء', 'جنوب سيناء']


def t(L, key):
    d = T.get(L) or T['ar']
    return d.get(key) or T['ar'].get(key) or key


def base(L, fn):
    """Base URL of the books store for this language, e.g. /ar/store/books."""
    return fn('books.html', L).rstrip('/')


def _cfg(L, fn, extra=''):
    b = base(L, fn)
    pay = {}
    for k, v in PAY.items():
        pay[k] = dict(v, value='') if v.get('placeholder') else dict(v)
    cfg = {'db': DB, 'lang': L, 'item': b + '/item/', 'cart': fn('cart.html', L), 'pay': pay, 'preview': True,
           'admin': '/' + L + '/store/admin/', 's': {k: t(L, k) for k in T['ar']}}
    return f'<script>window.SF={json.dumps(cfg, ensure_ascii=False)};window.SF_GOVS={json.dumps(GOVS, ensure_ascii=False)}</script>'


def _css():
    return '''<style>
.sf-head{display:flex;gap:16px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap}
.sf-head h1{margin:0 0 6px}
.sf-intro{margin:0;color:var(--mut,#666);max-width:60ch}
.sf-cartlink{white-space:nowrap}
.sf-samples{border:1px solid #d9b46a;background:rgba(217,180,106,.12);border-radius:10px;padding:10px 14px;font-size:.92rem}
.sf-cover{width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:10px;background:#0f3d3e}
.sf-cover-ph{width:100%;aspect-ratio:3/4;border-radius:10px;background:linear-gradient(160deg,#0f3d3e,#1d6b63);color:#f5f1e6;display:flex;align-items:center;justify-content:center;font-size:1.4rem;padding:12px;text-align:center}
.sf-badge{display:inline-block;font-size:.72rem;border:1px solid #d9b46a;color:#8a6d2f;border-radius:999px;padding:1px 8px;margin-inline-start:8px;vertical-align:middle}
.sf-item{display:grid;grid-template-columns:minmax(200px,320px) 1fr;gap:28px;align-items:start}
@media(max-width:700px){.sf-item{grid-template-columns:1fr}}
.sf-item h1{margin-top:0}
.sf-meta{color:var(--mut,#666);margin:0 0 10px}
.sf-price{font-size:1.6rem;font-weight:700;margin:14px 0}
.sf-actions{display:flex;gap:10px;flex-wrap:wrap;margin:16px 0}
.sf-pay{border:1px solid #d9b46a;border-radius:12px;padding:14px 16px;background:rgba(217,180,106,.1)}
.sf-pay dl{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;margin:8px 0}
.sf-pay dt{font-weight:700}
.sf-pay dd{margin:0;font-family:ui-monospace,monospace;direction:ltr;text-align:start}
.sf-warn{color:#a33;font-size:.85rem;margin:8px 0 0}
.sf-done{border:2px solid #2e7d5b;border-radius:14px;padding:18px 20px;background:rgba(46,125,91,.08)}
.sf-no{font-size:1.5rem;font-weight:700;direction:ltr;font-family:ui-monospace,monospace;letter-spacing:.06em}
.sf-status{min-height:1.4em;margin:8px 0}
.sf-status.bad{color:#a33}
.sf-status.ok{color:#2e7d5b}
.sf-cartrow{display:grid;grid-template-columns:1fr auto auto;gap:12px;align-items:center;border-bottom:1px solid rgba(0,0,0,.1);padding:10px 0}
.sf-cartrow b{font-weight:600}
.sf-del{background:none;border:0;color:#a33;cursor:pointer;font-size:1.1rem}
.sf-total{font-size:1.2rem;margin:14px 0}
.sf-form{display:grid;gap:12px;max-width:640px}
.sf-field{display:grid;gap:4px}
.sf-field label{font-weight:600;font-size:.92rem}
.sf-field input,.sf-field select,.sf-field textarea{font:inherit;padding:9px 11px;border:1px solid rgba(0,0,0,.2);border-radius:9px;background:transparent;color:inherit}
.sf-field small{color:var(--mut,#666);font-weight:400}
.sf-two{display:grid;grid-template-columns:1fr 1fr;gap:12px}
@media(max-width:600px){.sf-two{grid-template-columns:1fr}}
.sf-admin table{width:100%;border-collapse:collapse;font-size:.92rem}
.sf-admin th,.sf-admin td{text-align:start;padding:8px 6px;border-bottom:1px solid rgba(0,0,0,.1);vertical-align:top}
.sf-admin .row{display:grid;gap:10px;grid-template-columns:1fr 1fr}
.sf-pill{display:inline-block;border-radius:999px;padding:1px 9px;font-size:.78rem;border:1px solid currentColor}
.sf-pill.new{color:#8a6d2f}.sf-pill.paid{color:#2e7d5b}.sf-pill.cancelled{color:#a33}
</style>'''


def books_list_body(L, fn, prefix=''):
    b = base(L, fn)
    return f'''<section class="sf">
<div class="sf-head"><div><h1>{E(t(L,'books'))}</h1><p class="sf-intro">{E(t(L,'booksintro'))}</p></div>
<a class="btn ghost sf-cartlink" href="{fn('cart.html',L)}">{E(t(L,'cart'))} · <b id="sf-count">0</b></a></div>
<p class="sf-samples" id="sf-samples" hidden></p>
<p class="sf-samples" id="sf-preview">{E(t(L,'preview'))}</p>
<div id="sf-list" class="storegrid" aria-busy="true"><p class="note">{E(t(L,'loading'))}</p></div>
<p class="note">{E(t(L,'paynote'))}</p>
</section>
{_css()}
{_cfg(L, fn)}
<script src="{prefix}/shop.js?v=2" defer></script>'''


def item_body(L, fn, prefix=''):
    return f'''<article class="product sf" id="sf-item"><p class="note">{E(t(L,'loading'))}</p></article>
{_css()}
{_cfg(L, fn)}
<script src="{prefix}/shop.js?v=2" defer></script>'''


def cart_body(L, fn, prefix=''):
    govs = ''.join(f'<option value="{E(g)}">{E(g)}</option>' for g in GOVS)
    return f'''<section class="cartwrap sf">
<h1>{E(t(L,'cart'))}</h1>
<p class="sf-samples" id="sf-preview">{E(t(L,'preview'))}</p>
<div id="sf-cart" class="cartlist"></div>
<p class="empty" id="sf-cart-empty" hidden>{E(t(L,'cartempty'))} <a href="{base(L,fn)}/">{E(t(L,'books'))}</a></p>
<form id="sf-checkout" class="sf-form" novalidate>
  <div class="sf-two">
    <div class="sf-field"><label for="sf-name">{E(t(L,'name'))}</label><input id="sf-name" name="name" autocomplete="name" required></div>
    <div class="sf-field"><label for="sf-phone">{E(t(L,'phone'))}</label><input id="sf-phone" name="phone" inputmode="tel" autocomplete="tel" required placeholder="01xxxxxxxxx" dir="ltr"></div>
  </div>
  <div class="sf-two">
    <div class="sf-field"><label for="sf-email">{E(t(L,'email'))}</label><input id="sf-email" name="email" type="email" autocomplete="email" dir="ltr"></div>
    <div class="sf-field"><label for="sf-gov">{E(t(L,'gov'))}</label><select id="sf-gov" name="gov" required><option value="">{E(t(L,'choosegov'))}</option>{govs}</select></div>
  </div>
  <div class="sf-field"><label for="sf-address">{E(t(L,'address'))}</label><textarea id="sf-address" name="address" rows="2" required></textarea></div>
  <div class="sf-field"><label for="sf-notes">{E(t(L,'notes'))}</label><textarea id="sf-notes" name="notes" rows="2"></textarea></div>
  <p class="sf-total">{E(t(L,'total'))}: <b id="sf-total">—</b></p>
  <p class="sf-status" id="sf-status" role="status"></p>
  <button type="submit" class="btn" id="sf-submit">{E(t(L,'send'))}</button>
  <p class="note">{E(t(L,'checkoutnote'))} {E(t(L,'ordernote'))}</p>
</form>
<div id="sf-done" class="sf-done" hidden></div>
</section>
{_css()}
{_cfg(L, fn)}
<script src="{prefix}/shop.js?v=2" defer></script>'''


def admin_body(L, fn, prefix=''):
    return f'''<section class="sf sf-admin">
<h1>لوحة المتجر</h1>
<p class="note">دخول بإيميل وكلمة سر حساب الإدارة (نفس حساب الأكاديمية).</p>
<form id="ad-login" class="sf-form" style="max-width:420px">
  <div class="sf-field"><label for="ad-email">الإيميل</label><input id="ad-email" type="email" autocomplete="username" dir="ltr" required></div>
  <div class="sf-field"><label for="ad-pass">كلمة السر</label><input id="ad-pass" type="password" autocomplete="current-password" dir="ltr" required></div>
  <p class="sf-status" id="ad-msg" role="status"></p>
  <button class="btn" type="submit">دخول</button>
  <p class="note"><button type="button" class="btn ghost" id="ad-forgot">نسيت كلمة السر؟</button></p>
</form>
<div id="ad-app" hidden>
  <p class="note">مسجل دخول: <b id="ad-who"></b> · <button type="button" class="btn ghost" id="ad-out">خروج</button></p>

  <h2>المنتجات</h2>
  <form id="ad-prod" class="sf-form">
    <input type="hidden" id="ad-id">
    <div class="row">
      <div class="sf-field"><label for="ad-title">العنوان</label><input id="ad-title" required></div>
      <div class="sf-field"><label for="ad-author">الكاتب</label><input id="ad-author" value="أحمد سامي"></div>
    </div>
    <div class="sf-field"><label for="ad-desc">وصف قصير</label><textarea id="ad-desc" rows="2"></textarea></div>
    <div class="sf-field"><label for="ad-kind">النوع</label><select id="ad-kind"><option value="book">كتاب</option><option value="app">تطبيق</option></select></div>
    <div class="row">
      <div class="sf-field"><label for="ad-price">السعر بالجنيه</label><input id="ad-price" type="number" min="0" step="1" value="0" dir="ltr"></div>
      <div class="sf-field"><label for="ad-cover">رابط صورة الغلاف</label><input id="ad-cover" dir="ltr" placeholder="/covers/... أو https://..."></div>
    </div>
    <label class="sf-field" style="flex-direction:row;align-items:center;gap:8px"><input id="ad-pub" type="checkbox" style="width:auto"> منشور (يظهر في المتجر)</label>
    <p class="sf-status" id="ad-pmsg" role="status"></p>
    <div class="sf-actions"><button class="btn" type="submit">حفظ المنتج</button><button class="btn ghost" type="button" id="ad-reset">منتج جديد</button></div>
  </form>
  <table><thead><tr><th>العنوان</th><th>السعر</th><th>الحالة</th><th></th></tr></thead><tbody id="ad-ptb"></tbody></table>

  <h2>الطلبات</h2>
  <p class="note" id="ad-ostats"></p>
  <table><thead><tr><th>رقم الطلب</th><th>التاريخ</th><th>العميل</th><th>المنتجات</th><th>الإجمالي</th><th>الحالة</th><th></th></tr></thead><tbody id="ad-otb"></tbody></table>
</div>
</section>
{_css()}
{_cfg(L, fn)}
<script>window.SF_ADMIN_EMAILS={json.dumps(ADMIN_EMAILS)};window.SF_API_KEY={json.dumps(API_KEY)}</script>
<script src="{prefix}/shop-admin.js?v=4" defer></script>'''
