# -*- coding: utf-8 -*-
"""Seller accounts and their public pages. One page per (seller, role): developer, publisher, merchant."""
SELLERS = [
 dict(id='ahmed-sami',
      name={'ar': 'أحمد سامي', 'en': 'Ahmed Sami'},
      roles=['developer', 'publisher', 'merchant'],
      bio={'ar': 'مؤسس منصة المستشار ومعد محتواها. طالب في كلية الحقوق، بينشر شروحات مواد وملازم وأدوات بتساعد الطلبة.',
           'en': 'Founder of El Mostashar and its content editor. A law student publishing subject explanations, study notes and tools for students.'},
      since='2026'),
 dict(id='mostashar',
      name={'ar': 'المستشار', 'en': 'El Mostashar'},
      roles=['publisher', 'developer'],
      bio={'ar': 'حساب المستشار الرسمي على متجر الكتب ومتجر التطبيقات. بينشر الملازم والملخصات والتطبيقات مجانًا للجميع، والتحميل كله من موقعنا نفسه.',
           'en': 'The official El Mostashar account on the books store and the apps store. Publishes the study notes, summaries and apps free for everyone, with every download served from our own site.'},
      since='2026'),
 dict(id='atharha',
      name={'ar': 'أثرها', 'en': 'Atharha'},
      roles=['merchant'],
      bio={'ar': 'أثرها مشروع مجتمعي لمنتجات يدوية. الصفحة دي على متجر المستشار، والموقع الكامل مستضاف عندنا على /atharha/.',
           'en': 'Atharha is a community project for handmade products. This page is on the El Mostashar store; the full site is hosted with us at /atharha/.'},
      since='2026'),
]
ROLE = {
 'developer': {'ar': 'حساب مطور', 'en': 'Developer account', 'store': 'apps'},
 'publisher': {'ar': 'حساب ناشر', 'en': 'Publisher account', 'store': 'books'},
 'merchant': {'ar': 'حساب تاجر', 'en': 'Merchant account', 'store': 'main'},
}
STORE = {'main': {'ar': 'المتجر', 'en': 'Store'}, 'books': {'ar': 'متجر الكتب', 'en': 'Books store'},
         'apps': {'ar': 'متجر التطبيقات والإضافات', 'en': 'Apps and add-ons store'}}
TX = {
 'ar': dict(title='صفحة البائع', bio='نبذة', items='المنتجات', none='مفيش منتجات منشورة هنا لسه.',
            store='المتجر', roles='نوع الحساب', since='عضو من', verified='حساب موثّق'),
 'en': dict(title='Seller page', bio='About', items='Products', none='No products published here yet.',
            store='Store', roles='Account type', since='Member since', verified='Verified account'),
}
def tx(L, k):
    return (TX.get(L) or TX['en'])[k]
