# -*- coding: utf-8 -*-
"""Terms of service and privacy policy per account type: merchant, publisher, developer, buyer.
Arabic and English. Other site languages show the English text.
Commercial model (owner-approved, 4 Dec 2026): 2% commission, platform keeps majority of ad revenue,
seller paid directly today, gateway phase later with commission at source and weekly/monthly settlement,
earnings accrue daily at midnight, commission may be netted from the on-site balance.
"""
UPD = {'ar': 'آخر تحديث: 4 ديسمبر 2026', 'en': 'Last updated: 4 December 2026'}
ROLES = {
 'merchant': {'ar': 'حساب تاجر', 'en': 'Merchant account'},
 'publisher': {'ar': 'حساب ناشر', 'en': 'Publisher account'},
 'developer': {'ar': 'حساب مطور', 'en': 'Developer account'},
 'buyer': {'ar': 'المستخدم / المشتري', 'en': 'Buyer account'},
}
COMMON_AR = [
 ('طبيعة المنصة',
  'المستشار منصة بتجمع بائعين ومشترين. إحنا السوق اللي بيجمعكم، ومش طرف في العقد اللي بين البائع والمشتري، ومش بنضمن جودة المنتج ولا مطابقته للوصف. أي نزاع على منتج بيتحل بين البائع والمشتري، وإحنا بنساعد باللي في إيدينا.'),
 ('العمولة',
  'عمولة المنصة 2% من قيمة كل عملية بيع تتحقق من خلال المنصة. النسبة معلنة قبل النشر، وأي تغيير فيها بيتم إخطارك بيه قبل تطبيقه بمدة كافية.'),
 ('تحصيل العمولة - الوضع الحالي',
  'حاليًا المشتري بيدفع لك مباشرة (فودافون كاش أو إنستاباي أو أي وسيلة تتفقوا عليها)، وإحنا مابنحتفظش بفلوسك ولا بندخل في المسار. العمولة بتتحسب عليك وبتتسوى معانا بعدها بشكل دوري، أو بتتخصم من رصيدك على الموقع لو اخترت كده.'),
 ('تحصيل العمولة - بعد تشغيل بوابة الدفع',
  'لما بوابة الدفع بتاعتنا تشتغل، الدفع هيمر عن طريقنا، وهنخصم العمولة من المبلغ قبل ما يوصلك، وهنسوّي معاك أسبوعيًا أو شهريًا حسب اللي تختاره. الإعلان عن تشغيل البوابة بيتم قبل التطبيق، والمرحلة دي مابتدأش غير بإعلان رسمي مننا.'),
 ('الأرباح والرصيد',
  'أرباحك من المبيعات الأونلاين بتتسجل في حسابك يوميًا الساعة 12 بالليل، وتقدر تشوف الرصيد وهو بيكبر. التسوية الفعلية (التحويل) أسبوعية أو شهرية حسب اختيارك.'),
 ('مسؤولية المحتوى',
  'إنت المسؤول الوحيد عن المنتجات اللي بتنشرها: الملكية، الحقوق، الوصف، السعر، والملفات. ممنوع تنشر محتوى مخالف للقانون المصري، أو محتوى بتاع حد تاني من غير إذنه، أو برمجيات ضارة.'),
 ('الإزالة والتعليق',
  'لو منتج خالف الشروط، بنشيله فورًا وبنبلغك بالسبب. التكرار بيودي لتعليق مؤقت للحساب، وبعدها إيقاف دائم مع الاحتفاظ بحقوقنا القانونية.'),
 ('البيانات',
  'بتدينا بيانات الحساب اللازمة للتشغيل (الاسم، وسيلة التواصل، بيانات الدفع). مابنبيعش بياناتك، ومابنشاركهاش غير مع الجهات اللي بتخدم التشغيل أو لما القانون يطلب.'),
 ('التعديلات والقانون الواجب',
  'ممكن نعدل الشروط دي وتاريخ التحديث مكتوب فوق. الشروط بتخضع لقانون جمهورية مصر العربية، وأي نزاع بيترفع قدام محاكمها.'),
]
COMMON_EN = [
 ('What the platform is',
  'El Mostashar is a venue that brings sellers and buyers together. We are not a party to the contract between you and the buyer, and we do not warrant a product\'s quality or that it matches its description. Disputes over a product are settled between seller and buyer, and we help with what we can.'),
 ('Commission',
  'The platform commission is 2% of the value of every sale completed through the platform. The rate is published before you list, and any change is notified to you before it takes effect.'),
 ('Collecting commission - today',
  'Today the buyer pays you directly (Vodafone Cash, InstaPay or whatever you agree), and we never hold your money or sit in that flow. Commission is owed by you and settled with us periodically afterwards, or deducted from your on-site balance if you choose that.'),
 ('Collecting commission - after our gateway',
  'When our payment gateway goes live, payment passes through us, commission is deducted before the amount reaches you, and we settle with you weekly or monthly as you choose. The switch is announced before it applies; this phase does not begin without an official announcement from us.'),
 ('Earnings and balance',
  'Your online sales earnings are credited to your account daily at midnight and you can watch the balance build. Actual payout is weekly or monthly as you choose.'),
 ('Responsibility for content',
  'You are solely responsible for what you list: ownership, rights, description, price and files. Listing content that breaks Egyptian law, someone else\'s rights, or malicious software is prohibited.'),
 ('Removal and suspension',
  'A listing that breaks these terms is removed immediately and you are told why. Repeat breaches lead to a temporary suspension, then a permanent ban, with our legal rights reserved.'),
 ('Data',
  'You give us the account data needed to operate (name, contact, payment details). We do not sell your data and share it only with services that run the platform or where the law requires.'),
 ('Changes and governing law',
  'We may update these terms; the update date is shown above. They are governed by the laws of the Arab Republic of Egypt, and disputes go to its courts.'),
]
ROLE_AR = {
 'merchant': [('حساب التاجر','حساب التاجر بيفتح على المتجر الرئيسي بس، ومابيدخلش على متجر الكتب ولا متجر التطبيقات. المنتجات بتتنشر بفئة ووصف وصورة ونوع وسعر، وممكن تنزلها مجانًا بسعر صفر.')],
 'publisher': [('حساب الناشر','حساب الناشر بيفتح على متجر الكتب بس. إنت المسؤول عن حقوق نشر كل كتاب بتنشره، ولازم تكون مالك الحق أو مرخص لك بيه. الكتب ممكن تكون مجانية أو مدفوعة.')],
 'developer': [('حساب المطور','حساب المطور بيفتح على متجر التطبيقات والإضافات بس. كل تطبيق أو إضافة لازم تكون من تطويرك أو مرخص لك، وممنوع أي كود ضار أو تجسس أو انتهاك لخصوصية المستخدم. التطبيقات ممكن تكون مجانية أو مدفوعة.')],
 'buyer': [('حساب المشتري','تقدر تتصفح من غير حساب، والحساب بيبقى مطلوب لما تشتري أو تحمّل حاجة. إحنا مش طرف في البيع، والدفع بيتم للبائع مباشرة في الوضع الحالي، والملفات بتتسلم حسب وصف المنتج.')],
}
ROLE_EN = {
 'merchant': [('Merchant account','A merchant account reaches the main products store only; it does not reach the books store or the apps store. Listings carry a category, description, image, type and price, and may be listed free at price zero.')],
 'publisher': [('Publisher account','A publisher account reaches the books store only. You are responsible for the publishing rights of every book you list and must own or be licensed for them. Books may be free or paid.')],
 'developer': [('Developer account','A developer account reaches the apps and add-ons store only. Every app or add-on must be yours or licensed to you, and no harmful code, spyware or privacy violation is allowed. Apps may be free or paid.')],
 'buyer': [('Buyer account','You can browse without an account; an account is needed to buy or download. We are not a party to the sale, payment currently goes to the seller directly, and files are delivered as the listing describes.')],
}
PRIV_AR = [
 ('اللي بنجمعه','بيانات الحساب: الاسم، البريد أو رقم الموبايل، ووسيلة الدفع. وبيانات التشغيل: المنتجات، الطلبات، والأرباح.'),
 ('ليه بنجمعه','لتشغيل حسابك، توصيل المنتجات للمشتري، حساب العمولة والأرباح، ودعمك لو حصلت مشكلة.'),
 ('مين بيشوفه','إحنا وفريق التشغيل، ومزودي الخدمة اللي بنستخدمهم (استضافة، بريد، دفع). مابنبيعش بياناتك ولا بنشاركها لأغراض تسويق.'),
 ('مدة الحفظ','بنحفظ بيانات الحساب طول ما الحساب شغال، وسجلات الطلبات للمدة اللي القانون بيطلبها.'),
 ('حقوقك','تقدر تطلب نسخة من بياناتك، تصححها، أو تطلب حذف الحساب، وده بيتم في حدود التزاماتنا القانونية والمحاسبية.'),
 ('الأمان','بنحمي البيانات بوسائل معقولة، لكن مفيش نظام آمن 100%. لو حصل اختراق مؤثر بنبلغك.'),
]
PRIV_EN = [
 ('What we collect','Account data: name, email or phone, and payment details. Operating data: listings, orders and earnings.'),
 ('Why','To run your account, deliver products to buyers, calculate commission and earnings, and support you when something goes wrong.'),
 ('Who sees it','Us and the operating team, and the service providers we use (hosting, email, payments). We do not sell your data or share it for marketing.'),
 ('How long','Account data while the account is active, and order records for the period the law requires.'),
 ('Your rights','You can ask for a copy of your data, correct it, or ask for the account to be deleted, within our legal and accounting obligations.'),
 ('Security','We protect data with reasonable measures, but no system is perfectly secure. If a material breach affects you, we tell you.'),
]
def docs(role):
    ar_t = COMMON_AR[:1] + ROLE_AR[role] + COMMON_AR[1:]
    en_t = COMMON_EN[:1] + ROLE_EN[role] + COMMON_EN[1:]
    return {'ar': (ar_t, PRIV_AR), 'en': (en_t, PRIV_EN)}
def T(L, role, which):
    pair = docs(role)['ar'] if L == 'ar' else docs(role)['en']
    return pair[0] if which == 'terms' else pair[1]
def title(L, role, which):
    r = ROLES[role]['ar'] if L == 'ar' else ROLES[role]['en']
    return ('بنود الخدمة - ' if L == 'ar' else 'Terms of Service - ') + r if which == 'terms' else ('سياسة الخصوصية - ' if L == 'ar' else 'Privacy Policy - ') + r
IDX = {'ar': ('الصفحات القانونية', 'بنود الخدمة وسياسة الخصوصية لكل نوع حساب على منصة المستشار.'),
       'en': ('Legal pages', 'Terms of service and privacy policy for every account type on El Mostashar.')}
