"""Site content: videos, podcast episodes, blog posts. Add new items here."""
import xml.etree.ElementTree as ET
AUTHOR_ID='author-ahmed-sami'
V=[('Iouw7gLDtZY','المقدمة','Introduction'),
('cPG7v84Dz1o','الباب الأول: القضاء قبل المحاكم الأهلية ونشأة مجلس الدولة','Chapter 1: The judiciary before the National Courts and the founding of the State Council'),
('lKRHW3GyetE','الباب الثاني: التاريخ التشريعي لمجلس الدولة','Chapter 2: The legislative history of the State Council'),
('dK1AcD_n9I8','الباب الثالث: الأصل الفرنسي وأثره في مصر','Chapter 3: The French origin and its impact in Egypt'),
('U7jA5gwLuDI','الباب الرابع: هيكل مجلس الدولة وإجراءات دعوى الإلغاء','Chapter 4: Structure of the State Council and the annulment procedure'),
('jwfqVunI82c','الباب الخامس - جزء 1','Chapter 5 - Part 1'),
('jKFxQjkbyYk','الباب الخامس - جزء 3','Chapter 5 - Part 3'),
('OP2M4oKEKc4','الباب السادس - جزء 1','Chapter 6 - Part 1')]
EN_EPS=['Introduction: administrative judiciary in two sentences','Chapter 1: The judiciary in Egypt before the National Courts and the rise of administrative justice','Chapter 2: Legislative development of the Egyptian State Council','Chapter 3: Origins of French administrative justice and its impact on Egypt','Chapter 4: Structure, jurisdiction, procedures and the Commissioners Authority','Chapter 5: Annulment, Part 1: definition and conditions','Chapter 5: Annulment, Part 2: the time limit','Chapter 5: Annulment, Part 3: grounds for annulment and effect of the judgment','Chapter 6: Compensation, Part 1: concept, jurisdiction and elements','Chapter 6: Compensation, Part 2: faulty service, personal fault and liability without fault','Chapter 6: Compensation, Part 3: relation to annulment, limitation and assessment','Chapter 7: Verifying and correcting common information','Chapter 8: Additions from review notes','Chapter 9: Compensation and administrative liability, additions','Chapter 10: Admissibility conditions of the annulment action, additions','Chapter 11: Jurisdiction and administrative liability, additions','Chapter 12: Annulment, time limit, procedures and discipline, additions','Quick memory sheet: dates and numbers']
eps=[]
for i in ET.parse('src/rss.xml').findall('.//item'):
    eps.append(dict(ar=i.findtext('title'),url=i.find('enclosure').get('url'),dur=i.findtext('{http://www.itunes.com/dtds/podcast-1.0.dtd}duration')))
eps.reverse()
for n,e in enumerate(eps,1): e['slug']=f'ep{n}'; e['en']=EN_EPS[n-1]
POSTS=[
dict(id='post-start',date='2026-12-03',vid='Iouw7gLDtZY',
 ar=dict(t='المستشار: إيه الحكاية ونبدأ منين؟',d='تعريف بسيط بالمنصة وترتيب مذاكرة القضاء الإداري.',
  body=['المستشار منصة معرفة مبسطة بنشرح فيها المواد باب بباب، وبنضيف عليها ملازم وكتب صوتية وكورسات. بدأنا بكلية الحقوق، ومادة القضاء الإداري للفرقة التالتة هي أول مادة.','المقدمة دي أحسن نقطة بداية. بعدها كمّل الأبواب بالترتيب من صفحة الفرقة التالتة، وسمّع الحلقات الصوتية وانت ماشي أو قبل الامتحان بيوم.']),
 en=dict(t='Al-Mostashar: what is it and where to start?',d='A simple introduction to the platform and a study order for Administrative Judiciary.',
  body=['Al-Mostashar is a simple knowledge platform. We explain each subject chapter by chapter and add study notes, audiobooks and courses. We began with the Faculty of Law, and Administrative Judiciary for the third year is the first subject.','This introduction is the best place to start. After it, follow the chapters in order from the third year page, and listen to the audio episodes on the move or the day before the exam.'])),
dict(id='post-series',date='2026-12-03',vid='cPG7v84Dz1o',
 ar=dict(t='سلسلة القضاء الإداري: ترتيب الأبواب',d='خريطة السلسلة من الباب الأول للسادس بفيديو وبودكاست.',
  body=['السلسلة مقسمة أبواب. كل باب ليه فيديو على يوتيوب وحلقة صوتية قصيرة على الموقع. ابدأ بالباب الأول ده، وبعدها كمّل بالترتيب.','الفيديوهات اللي نزلت لحد دلوقتي: المقدمة، الأبواب من الأول للرابع، الباب الخامس (جزء 1 وجزء 3)، والباب السادس جزء 1. باقي الأجزاء بتنزل تباعًا.']),
 en=dict(t='Administrative Judiciary series: chapter order',d='A map of the series from chapter 1 to chapter 6 with video and podcast.',
  body=['The series is split into chapters. Each chapter has a YouTube video and a short audio episode on this site. Start with chapter 1 below, then continue in order.','Videos published so far: the introduction, chapters 1 to 4, chapter 5 (parts 1 and 3) and chapter 6 part 1. The remaining parts are published as they are ready.']))]

# Assistive-technology sections. Each gets one page per language (/ar/nvda, /en/jieshuo ...).
# versions: (label, date, download_url or None, notes_url). Downloads point to the official sources.
SECTIONS={
 'nvda':dict(
  name={'ar':'NVDA قارئ الشاشة','en':'NVDA screen reader'},
  intro={'ar':'NVDA قارئ شاشة مجاني ومفتوح المصدر لويندوز من NV Access. هنا إصداراته وإضافاته وكل ما يخصه.','en':'NVDA is a free, open source screen reader for Windows from NV Access. Here are its versions, add-ons and everything related to it.'},
  blocks=[('الإضافات','Add-ons'),('الأدوات','Tools'),('مقالات','Articles')],
  versions=[('2026.3.2','2026-12-02','https://download.nvaccess.org/releases/stable/nvda_2026.3.2.exe','https://www.nvaccess.org/post/nvda-2026-3-2/'),('2026.3.1','2026-11-09',None,'https://www.nvaccess.org/post/nvda-2026-3-1/')],
  official=[('NV Access','https://www.nvaccess.org/download/'),('GitHub','https://github.com/nvaccess/nvda/releases'),('NVDA add-ons','https://addons.nvda-project.org/')]),
 'jieshuo':dict(
  name={'ar':'جي شو بلس (Jieshuo Plus)','en':'Jieshuo Plus'},
  intro={'ar':'جي شو بلس قارئ شاشة صيني لأندرويد (解说)، ومعروف كمان باسم CSR. هنا التطبيق وإضافاته وأدواته ومقالات عنه.','en':'Jieshuo Plus is a Chinese screen reader for Android (解说), also known as CSR. Here are the app, its add-ons, tools and articles about it.'},
  blocks=[('الإضافات','Add-ons'),('الأدوات','Tools'),('مقالات','Articles')],
  versions=[('20261008','2026-10-08',None,'https://github.com/nirenr/jieshuo/releases')],
  official=[('jieshuo.ltd','https://jieshuo.ltd/'),('GitHub','https://github.com/nirenr/jieshuo/releases'),('Accessible Android','https://accessibleandroid.com/jieshuo-screen-reader/')]),
 'books':dict(group='topic',
  name={'ar':'الكتب','en':'Books'},
  intro={'ar':'كل ما يخص الكتب: معلومات عن الكتاب، مراجعات، ملخصات، مقالات، شروحات، وكتب صوتية.','en':'Everything about books: book info, reviews, summaries, articles, explanations and audiobooks.'},
  blocks=[('معلومات الكتب','Book info'),('مراجعات','Reviews'),('ملخصات','Summaries'),('مقالات','Articles'),('شروحات','Explanations'),('كتب صوتية','Audiobooks')],versions=[],official=[]),
 'android':dict(group='topic',
  name={'ar':'أندرويد','en':'Android'},
  intro={'ar':'قسم أندرويد: تطبيقات، شروحات، نصايح، ومقالات.','en':'The Android section: apps, explainers, tips and articles.'},
  blocks=[('تطبيقات','Apps'),('شروحات','Explainers'),('نصايح','Tips'),('مقالات','Articles')],versions=[],official=[]),
 'windows':dict(group='topic',
  name={'ar':'ويندوز','en':'Windows'},
  intro={'ar':'قسم ويندوز: برامج، شروحات، نصايح، ومقالات.','en':'The Windows section: programs, explainers, tips and articles.'},
  blocks=[('برامج','Programs'),('شروحات','Explainers'),('نصايح','Tips'),('مقالات','Articles')],versions=[],official=[]),
 'devices':dict(group='topic',
  name={'ar':'الأجهزة','en':'Devices'},
  intro={'ar':'شروحات ومراجعات للأجهزة الإلكترونية: موبايلات، كمبيوترات، ولابتوبات. كل مراجعة بتنقسم مميزات وعيوب.','en':'Explainers and reviews of electronic devices: phones, computers and laptops. Every review is split into pros and cons.'},
  blocks=[('موبايلات','Phones'),('كمبيوترات','Computers'),('لابتوبات','Laptops'),('مميزات وعيوب','Pros and cons')],versions=[],official=[])
}
