"""El Mostashar store: product catalogue + page renderers.

The store is ours: static product pages, a small client-side cart, and an
order form that posts to the Telegram-bot Cloudflare Worker. Payment is
arranged with the buyer after the order reaches the bot (Vodafone Cash /
InstaPay / gateway later), so prices are shown as a starting quote and the
bot confirms the final one.

Set WORKER_ENDPOINT to the deployed Worker URL to switch the order form on.
While it is empty the order button falls back to Telegram.
"""
import html, json, os

E = html.escape

_HERE = os.path.dirname(os.path.abspath(__file__))
CATALOGUE_FILE = os.path.join(_HERE, 'products.json')


def load_catalogue():
    """Product catalogue, authored in src/products.json (single source of truth)."""
    try:
        with open(CATALOGUE_FILE, encoding='utf-8') as f:
            data = json.load(f)
        items = data['products'] if isinstance(data, dict) else data
        return items or None
    except (OSError, ValueError, KeyError, TypeError):
        return None

# Order endpoint for the bot Worker (contract agreed with the bots agent).
# POST /order, JSON body {type, text, contact, chat}, header X-Order-Key.
# The form stays disabled until the key is relayed; the Telegram button always works.
WORKER_ENDPOINT = 'https://mostashar-bots.elmostashar-official.workers.dev/order'
WORKER_KEY = 'BthGNLGqkDPY5mdw0I11LQjf4VNwuS'
ORDER_LIVE = bool(WORKER_ENDPOINT and WORKER_KEY)
# product kind -> delivery type the bot understands
DELIVERY = {'pdf': 'file', 'audio': 'audio', 'course': 'video', 'app': 'file', 'ext': 'file', 'craft': 'text'}


KIND_STORE = {'pdf': 'main', 'audio': 'main', 'course': 'main', 'craft': 'main', 'book': 'books', 'app': 'apps', 'ext': 'apps'}

def store_of(p):
    """Which of the three stores a product belongs to, derived from its kind."""
    return KIND_STORE.get((p.get('kind') or '').lower(), 'main')

CONTACT_BOT = 'https://t.me/ElMostasharContact_bot'

# Product kinds drive the icon and the delivery wording.
KINDS = {
    'pdf':   {'ar': 'ملزمة PDF', 'en': 'PDF notes'},
    'audio': {'ar': 'كتاب صوتي', 'en': 'Audiobook'},
    'course': {'ar': 'كورس', 'en': 'Course'},
    'app':   {'ar': 'تطبيق', 'en': 'App'},
    'ext':   {'ar': 'إضافة', 'en': 'Extension'},
    'craft': {'ar': 'منتج يدوي', 'en': 'Handmade'},
}

T = {
    'ar': {
        'store': 'المتجر',
        'books': 'متجر الكتب',
        'other_platform': 'منصات تانية',
        'appsintro': 'تطبيقات وإضافات للمستشار على ويندوز ولينكس وأندرويد. الإضافات والامتدادات نوع لوحده.',
        'download': 'تحميل مجاني',
        'pages': 'صفحة',
        'free': 'مجاني',
        'empty': 'مفيش منتجات منشورة هنا لسه. أول ما ينزل منتج هيظهر في المكان ده.',
        'booksintro': 'كتب ومراجع قانونية بصيغة PDF، تنزيل فوري بعد الطلب. حسابات الناشرين منفصلة عن المتجر الرئيسي.',
        'apps': 'التطبيقات',
        'ext': 'الإضافات',
        'all': 'كل المنتجات',
        'price_on_request': 'السعر عند الطلب',
        'order': 'اطلب الآن',
        'add': 'أضف إلى السلة',
        'cart': 'السلة',
        'cart_empty': 'السلة فاضية. اختار منتج من المتجر وابدأ.',
        'order_via_bot': 'اطلب عبر تيليجرام',
        'delivery': 'التسليم',
        'delivery_note': 'بعد تأكيد الطلب على البوت، بيوصلك المنتج على تيليجرام بنفس نوعه (ملف، فيديو، صوت أو صورة).',
        'pay_note': 'الدفع بعد تأكيد الطلب: فودافون كاش أو إنستاباي، وبوابات الدفع الإلكتروني هتتضاف قريبًا.',
        'details': 'التفاصيل',
        'draft': 'منتج تجريبي',
        'about': 'عن المنتج',
        'name': 'الاسم',
        'contact': 'رقم الموبايل أو حساب تيليجرام',
        'notes': 'ملاحظات (اختياري)',
        'send_order': 'أرسل الطلب',
        'total': 'الإجمالي',
        'remove': 'احذف',
        'checkout_note': 'هنراجع طلبك ونرد عليك بالسعر النهائي وطريقة الدفع.',
    },
    'en': {
        'store': 'Store',
        'apps': 'Apps',
        'ext': 'Extensions',
        'all': 'All products',
        'price_on_request': 'Price on request',
        'order': 'Order now',
        'add': 'Add to cart',
        'cart': 'Cart',
        'cart_empty': 'Your cart is empty. Pick something from the store.',
        'order_via_bot': 'Order via Telegram',
        'delivery': 'Delivery',
        'delivery_note': 'Once the order is confirmed on the bot, the product arrives on Telegram in its own format (file, video, audio or image).',
        'pay_note': 'Payment after confirmation: Vodafone Cash or InstaPay. Card gateways are coming.',
        'details': 'Details',
        'draft': 'Draft product',
        'about': 'About',
        'name': 'Name',
        'contact': 'Phone number or Telegram handle',
        'notes': 'Notes (optional)',
        'send_order': 'Send order',
        'total': 'Total',
        'remove': 'Remove',
        'checkout_note': 'We review the order and reply with the final price and how to pay.',
    },
}

# Fallback catalogue, used only if src/products.json is missing.
# Prices are None until the user sets them; the bot quotes the final price.
_FALLBACK = [
    {
        'id': 'civil-law-notes',
        'kind': 'pdf',
        'draft': True,
        'title': {'ar': 'ملزمة القانون المدني - الجزء الأول', 'en': 'Civil Law Notes - Part One'},
        'desc': {
            'ar': 'شرح مبسط لأهم نقاط المادة، مع ملخصات وجداول مراجعة سريعة قبل الامتحان.',
            'en': 'A simplified walk through the subject with summaries and quick revision tables.',
        },
        'features': {
            'ar': ['ملف PDF منسق للطباعة', 'ملخصات وجداول مراجعة', 'تحديثات مجانية للملزمة'],
            'en': ['Print-ready PDF', 'Summaries and revision tables', 'Free updates'],
        },
        'price': None,
    },
    {
        'id': 'study-course',
        'kind': 'course',
        'draft': True,
        'title': {'ar': 'كورس المذاكرة الفعّالة', 'en': 'Effective Study Course'},
        'desc': {
            'ar': 'خطة مذاكرة عملية بالأسبوع واليوم، وإزاي تتعامل مع المواد الكبيرة قبل الامتحان.',
            'en': 'A practical weekly and daily study plan for big subjects before exams.',
        },
        'features': {
            'ar': ['فيديوهات قصيرة', 'خطة جاهزة للتطبيق', 'متابعة على البوت'],
            'en': ['Short videos', 'A plan you can start today', 'Follow-up on the bot'],
        },
        'price': None,
    },
    {
        'id': 'intro-law-audio',
        'kind': 'audio',
        'draft': True,
        'title': {'ar': 'كتاب صوتي: مدخل إلى القانون', 'en': 'Audiobook: Introduction to Law'},
        'desc': {
            'ar': 'مدخل مسموع للمادة، تسمعه في المواصلات أو قبل النوم بدل ما تقرا.',
            'en': 'A listenable introduction to the subject for commutes and before sleep.',
        },
        'features': {
            'ar': ['ملفات صوتية عالية الجودة', 'مدة إجمالية قصيرة ومركزة'],
            'en': ['High-quality audio files', 'Short and focused'],
        },
        'price': None,
    },
]
PRODUCTS = load_catalogue() or _FALLBACK


def t(L, key):
    """Store string for language L, falling back to Arabic."""
    d = T.get(L) or T['ar']
    return d.get(key) or T['ar'].get(key) or key


def pick(d, L):
    """Pick a per-language value from a product dict, falling back to Arabic."""
    if isinstance(d, dict):
        return d.get(L) or d.get('ar') or ''
    return d or ''


def kind_label(p, L):
    k = KINDS.get(p['kind'], {})
    return k.get(L) or k.get('ar') or p['kind']


def price_label(p, L):
    if p.get('free') or p.get('price') == 0:
        return t(L, 'free')
    if p.get('price'):
        return f"{p['price']} EGP"
    return t(L, 'price_on_request')


def store_index_body(L, fn, products=None):
    items = products if products is not None else PRODUCTS
    cards = []
    for p in items:
        cards.append(
            f'<a class="card pcard" href="{fn("p-" + p["id"] + ".html", L)}">'
            f'<div class="picon">{E(kind_label(p, L))}</div>'
            f'<h3>{E(pick(p["title"], L))}</h3>'
            f'<p>{E(pick(p["desc"], L))}</p>'
            f'<div class="prow"><span class="pprice">{E(price_label(p, L))}</span>'
            f'<span class="pmore">{E(t(L, "details"))} →</span></div></a>'
        )
    if not cards:
        return f'<p class="note">{E(t(L, "empty"))}</p>'
    return (
        f'<section class="storegrid">{"".join(cards)}</section>'
        f'<p class="note">{E(t(L, "pay_note"))}</p>'
    )


def product_body(L, p, fn):
    feats = pick(p.get('features'), L) or []
    fl = ''.join(f'<li>{E(f)}</li>' for f in feats)
    title = pick(p['title'], L)
    desc = pick(p['desc'], L)
    bot_msg = f'{title}'
    return f'''<article class="product">
<p class="pbadge">{E(kind_label(p, L))}</p>
<h1>{E(title)}</h1>
<p class="plead">{E(desc)}</p>
<div class="pbox">
  <div class="ppricebig">{E(price_label(p, L))}</div>
  {download_btn(p, L)}
  <button type="button" class="btn add" data-id="{E(p["id"])}" data-title="{E(title)}" data-kind="{E(kind_label(p, L))}" data-price="{E(price_label(p, L))}">{E(t(L, "add"))}</button>
  <a class="btn ghost" href="{CONTACT_BOT}?text={E(html.escape(bot_msg, quote=True))}" target="_blank" rel="noopener">{E(t(L, "order_via_bot"))}</a>
</div>
<h2>{E(t(L, "about"))}</h2>
<ul class="pfeat">{fl}</ul>
<h2>{E(t(L, "delivery"))}</h2>
<p>{E(t(L, "delivery_note"))}</p>
<p class="note">{E(t(L, "pay_note"))}</p>
</article>'''


PLATFORMS = {'windows': 'ويندوز', 'linux': 'لينكس', 'android': 'أندرويد'}
PLATFORM_ORDER = ('windows', 'linux', 'android')


def apps_body(L, fn, products=None):
    """Apps store body: one section per platform (Windows, Linux, Android)."""
    items = products if products is not None else [p for p in PRODUCTS if p.get('kind') == 'app']
    out = []
    for plat in PLATFORM_ORDER:
        group = [p for p in items if (p.get('platform') or '').lower() == plat]
        label = PLATFORMS[plat]
        body = store_index_body(L, fn, group) if group else f'<p class="note">{E(t(L, "empty"))}</p>'
        out.append(f'<section class="platsec" id="{plat}"><h2>{E(label)}</h2>{body}</section>')
    other = [p for p in items if (p.get('platform') or '').lower() not in PLATFORM_ORDER]
    if other:
        out.append('<section class="platsec" id="other"><h2>' + E(t(L, 'other_platform')) + '</h2>' + store_index_body(L, fn, other) + '</section>')
    return ''.join(out)


def download_btn(p, L):
    """Free products with a hosted file get a direct download from our own domain."""
    f = p.get('file')
    if not f:
        return ''
    pages = p.get('pages')
    label = t(L, 'download') + (f' ({pages} ' + t(L, 'pages') + ')' if pages else '')
    return f'<a class="btn" href="{E(f)}" download rel="noopener">{E(label)}</a>'


def cart_body(L, fn):
    """Cart + order form. The form posts JSON to WORKER_ENDPOINT (store.js)."""
    disabled = '' if ORDER_LIVE else ' disabled'
    note = '' if ORDER_LIVE else '<p class="note" id="cart-offline">Order sending opens with the bot.</p>'
    return f'''<section class="cartwrap">
<h1>{E(t(L, "cart"))}</h1>
<div id="cart-list" class="cartlist"></div>
<p class="empty" id="cart-empty">{E(t(L, "cart_empty"))} <a href="{fn("cart.html", L).rsplit("/", 1)[0]}/">{E(t(L, "store"))}</a></p>
<form id="order-form" class="orderform" data-endpoint="{E(WORKER_ENDPOINT)}" data-key="{E(WORKER_KEY)}">
  <div class="frow"><label for="of-name">{E(t(L, "name"))}</label><input id="of-name" name="name" required autocomplete="name"></div>
  <div class="frow"><label for="of-contact">{E(t(L, "contact"))}</label><input id="of-contact" name="contact" required autocomplete="tel"></div>
  <div class="frow"><label for="of-notes">{E(t(L, "notes"))}</label><textarea id="of-notes" name="notes" rows="3"></textarea></div>
  <div class="ptotal">{E(t(L, "total"))}: <b id="cart-total" data-onrequest="{E(t(L, "price_on_request"))}">{E(t(L, "price_on_request"))}</b></div>
  <p class="note" id="cart-status"></p>
  {note}
  <button type="submit" class="btn"{disabled}>{E(t(L, "send_order"))}</button>
  <p class="note">{E(t(L, "checkout_note"))}</p>
</form>
</section>'''
