"""AI assistant landing page: hero, what it does, live examples, tiers, CTA.

The page talks to the bots Worker (web API): POST /web/ask, POST /web/listen,
GET /web/file. All client-side, no key needed.
"""
import html
E = html.escape

WORKER = 'https://mostashar-bots.elmostashar-official.workers.dev'
BOT = 'https://t.me/ElMostasharAI_bot'

S = {
 'ar': dict(
   title='المستشار AI',
   hero='مساعدك القانوني بالعربي',
   tag='اكتب سؤالك، واستلم رد منسق وملف جاهز تنزّله وتعدّل فيه — في ثواني.',
   ph='اكتب سؤالك القانوني هنا…',
   ask='اسأل',
   limit='١٥ سؤال في اليوم مجانًا. الردود معلومات عامة مش استشارة قانونية ملزمة.',
   thinking='بجهّز الرد…',
   dl='نزّل الملف',
   listen='استمع',
   again='اسأل تاني',
   err='حصلت مشكلة، حاول تاني بعد شوية.',
   quota='وصلت حد النهارده. جرّب تاني بكرة أو افتح البوت على تيليجرام.',
   what='بيعمل إيه؟',
   f1t='يفهمك بالعربي', f1d='اسأل بأي لهجة، أو ابعت صوتك على تيليجرام وهو يفرّغه ويرد.',
   f2t='ملف وورد جاهز', f2d='الرد بيجيلك منسق كملف Word تنزّله وتعدّل فيه زي ما تحب.',
   f3t='نسخة EPUB للكتب', f3d='لو طلبت كتاب أو ملزمة، بيجيلك EPUB يتقرا على أي موبايل.',
   f4t='اسمع الرد', f4d='زرار استمع بيقرا الرد بصوت، تقدر تسمعه وإنت ماشي.',
   ex='أمثلة حقيقية',
   exd='دي أسئلة حقيقية اتسألت وجاوبناها. دوس على أي واحد وشوف.',
   exs=['شروط قبول دعوى الإلغاء قدام مجلس الدولة',
        'إزاي أعمل عقد إيجار سكني صح؟',
        'الفرق بين الطلاق الخلعي والطلاق بالاتفاق',
        'ملزمة عن قانون العمل الجديد'],
   tiers='العضويات',
   tiersd='المساعد مجاني بالكامل بحد يومي. العضويات بتشيل الإعلانات وتزوّد الحد.',
   t1='مجانية', t1d='بإعلانات، وحد يومي للأسئلة.',
   t2='مدفوعة', t2d='بدون إعلانات وحد أعلى.',
   t3='هدية', t3d='عضوية مدفوعة يهديها لك حد بكود.',
   account='شوف عضويتك',
   cta='افتح المساعد على تيليجرام',
   ctanote='نفس المساعد، بس تقدر تبعت صوتك وصورك وتستلم الملفات في الشات.'),
 'en': dict(
   title='El Mostashar AI',
   hero='Your legal assistant, in Arabic',
   tag='Ask a question and get a formatted answer plus a file you can download and edit, in seconds.',
   ph='Type your legal question…',
   ask='Ask',
   limit='15 questions a day, free. Answers are general information, not binding legal advice.',
   thinking='Writing the answer…',
   dl='Download the file',
   listen='Listen',
   again='Ask another',
   err='Something went wrong. Try again in a moment.',
   quota='You hit today\u2019s limit. Try again tomorrow, or open the bot on Telegram.',
   what='What it does',
   f1t='Understands Arabic', f1d='Ask in any dialect, or send a voice note on Telegram and it transcribes and answers.',
   f2t='A ready Word file', f2d='Every answer comes as a formatted Word file you can download and edit.',
   f3t='EPUB for books', f3d='Ask for a book or study notes and you get an EPUB that reads well on a phone.',
   f4t='Listen to the answer', f4d='The listen button reads the answer out loud so you can take it with you.',
   ex='Real examples',
   exd='These are real questions people asked. Tap one to try it.',
   exs=['Conditions for an annulment case before the State Council',
        'How do I write a residential lease properly?',
        'Khul\u2019 vs divorce by agreement',
        'Study notes on the new labour law'],
   tiers='Memberships',
   tiersd='The assistant is free with a daily limit. Memberships remove ads and raise the limit.',
   t1='Free', t1d='With ads and a daily question limit.',
   t2='Paid', t2d='No ads, higher limit.',
   t3='Gifted', t3d='A paid membership someone gave you with a code.',
   account='See your membership',
   cta='Open the assistant on Telegram',
   ctanote='Same assistant, but you can send voice notes and photos and get files back in the chat.'),
}


def tx(L, k):
    return (S.get(L) or S['en']).get(k) or S['en'][k]


def ai_body(L):
    g = lambda k: E(tx(L, k))
    chips = ''.join(f'<button type="button" class="chip" data-q="{E(q)}">{E(q)}</button>' for q in tx(L, 'exs'))
    feats = ''.join(
        f'<div class="card"><h3>{g(t)}</h3><p>{g(d)}</p></div>'
        for t, d in (('f1t', 'f1d'), ('f2t', 'f2d'), ('f3t', 'f3d'), ('f4t', 'f4d')))
    tiers = ''.join(
        f'<div class="card tier"><h3>{g(t)}</h3><p>{g(d)}</p></div>'
        for t, d in (('t1', 't1d'), ('t2', 't2d'), ('t3', 't3d')))
    return f'''<section class="ai" id="ai" data-worker="{WORKER}" data-thinking="{g('thinking')}" data-err="{g('err')}" data-quota="{g('quota')}">
<section class="hero aihar">
<h1>{g('title')}</h1><p class="slogan">{g('hero')}</p><p class="sub">{g('tag')}</p>
<form class="sbox big" id="ai-form" autocomplete="off"><input type="text" id="ai-q" placeholder="{g('ph')}" aria-label="{g('ask')}" required><button type="submit" class="btn">{g('ask')}</button></form>
<p class="note">{g('limit')}</p>
</section>
<section id="ai-out" hidden>
<h2 id="ai-title"></h2>
<div class="aians" id="ai-answer"></div>
<p class="aiact"><button type="button" class="btn" id="ai-dl" hidden>{g('dl')}</button> <button type="button" class="btn ghost" id="ai-listen" hidden>{g('listen')}</button> <button type="button" class="btn ghost" id="ai-again">{g('again')}</button></p>
<audio id="ai-audio" controls hidden></audio>
</section>
<section><h2>{g('what')}</h2><div class="grid">{feats}</div></section>
<section><h2>{g('ex')}</h2><p class="note">{g('exd')}</p><div class="chips">{chips}</div></section>
<section><h2>{g('tiers')}</h2><p class="note">{g('tiersd')}</p><div class="grid">{tiers}</div><p><a class="btn ghost" href="/{L}/store/account">{g('account')}</a></p></section>
<section class="cta"><a class="btn big" href="{BOT}" target="_blank" rel="noopener">{g('cta')}</a><p class="note">{g('ctanote')}</p></section>
</section>
<script src="/ai.js"></script>'''
