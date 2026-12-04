"""Account page: Supabase auth + membership tier. Client-side only (static site)."""
import html
E = html.escape
SUPABASE_URL = 'https://przfescoptlniryebjua.supabase.co'
SUPABASE_KEY = 'sb_publishable_iIsq9-prMkjRPcaB1MerLQ_mwhRbkpP'  # publishable, safe in browser (RLS on)
S = {
 'ar': dict(title='حسابي', lead='سجّل دخولك لمتابعة عضويتك، وتفعيل رقمك على تيليجرام، واستخدام كود الهدية.',
   email='البريد الإلكتروني', pw='كلمة المرور (٨ حروف على الأقل)', signin='دخول', signup='حساب جديد', google='الدخول بجوجل', out='خروج',
   tier='عضويتك', t_waitlist='قائمة الانتظار', t_free='مجانية (بإعلانات)', t_paid='مدفوعة (بدون إعلانات)', t_gifted='هدية (بدون إعلانات)',
   until='تنتهي في', tg='تفعيل تيليجرام', tgbtn='اطلب كود التفعيل', tgnote='ابعت الكود للبوت على تيليجرام بالأمر /verify ومعاه الكود:',
   gift='كود هدية', giftph='اكتب كود الهدية', redeem='فعّل الكود', ok='تمت العملية', err='حصل خطأ، حاول تاني', ads='النسخة المجانية فيها إعلانات.',
   check='تحقق من بريدك لتأكيد الحساب.'),
 'en': dict(title='My account', lead='Sign in to see your membership, verify your Telegram, and redeem a gift code.',
   email='Email', pw='Password (8+ characters)', signin='Sign in', signup='Create account', google='Continue with Google', out='Sign out',
   tier='Your membership', t_waitlist='Waitlist', t_free='Free (with ads)', t_paid='Paid (no ads)', t_gifted='Gifted (no ads)',
   until='Expires', tg='Telegram verification', tgbtn='Get a verification code', tgnote='Send this code to the bot on Telegram with /verify:',
   gift='Gift code', giftph='Enter gift code', redeem='Redeem', ok='Done', err='Something went wrong, try again', ads='The free tier shows ads.',
   check='Check your email to confirm the account.'),
}
def tx(L, k): return (S.get(L) or S['en']).get(k) or S['en'][k]
def account_body(L):
    g = lambda k: E(tx(L, k))
    data = ' '.join(f'data-{k}="{E(tx(L,k))}"' for k in ('t_waitlist','t_free','t_paid','t_gifted','until','ok','err','ads','check','tgnote'))
    return f'''<section class="acct" id="acct" data-url="{SUPABASE_URL}" data-key="{SUPABASE_KEY}" {data}>
<h1>{g('title')}</h1><p class="lead">{g('lead')}</p>
<div id="acct-out"><form id="acct-form" class="orderform">
<div class="frow"><label for="ac-email">{g('email')}</label><input id="ac-email" type="email" required autocomplete="email"></div>
<div class="frow"><label for="ac-pw">{g('pw')}</label><input id="ac-pw" type="password" minlength="8" required autocomplete="current-password"></div>
<p class="note" id="acct-msg" role="status"></p>
<button class="btn" type="submit" data-act="in">{g('signin')}</button> <button class="btn ghost" type="button" id="ac-up">{g('signup')}</button> <button class="btn ghost" type="button" id="ac-google">{g('google')}</button>
</form></div>
<div id="acct-in" hidden>
<h2>{g('tier')}</h2><p><b id="ac-tier"></b> <span id="ac-exp"></span></p><p class="note" id="ac-ads"></p>
<h2>{g('tg')}</h2><p><button class="btn" id="ac-tg">{g('tgbtn')}</button></p><p id="ac-tgout" class="note"></p>
<h2>{g('gift')}</h2><div class="frow"><input id="ac-gift" placeholder="{g('giftph')}"></div><p><button class="btn" id="ac-redeem">{g('redeem')}</button></p>
<p><button class="btn ghost" id="ac-signout">{g('out')}</button></p>
</div></section>
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script><script src="/account.js"></script>'''
