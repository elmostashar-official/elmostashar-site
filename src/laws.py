"""Egyptian law library: core statutes, each with a hosted PDF, an in-page reader and a download."""
LAWS = [
 dict(id='constitution-2014', file='constitution-2014.pdf',
      t={'ar':'دستور جمهورية مصر العربية 2014','en':'Constitution of Egypt 2014'},
      meta={'ar':'دستور 2014 (المعدل 2019)','en':'2014 Constitution (as amended 2019)'},
      cat={'ar':'الدستور','en':'Constitution'},
      d={'ar':'القانون الأعلى في الدولة: نظام الحكم، الحقوق والحريات، السلطات العامة، والمبادئ الاقتصادية والاجتماعية.',
         'en':'The supreme law: the system of government, rights and freedoms, public powers, and the economic and social principles.'},
      src=('مجلس الوزراء - مصر','https://moss.gov.eg/media/jxearltm/%D8%AF%D8%B3%D8%AA%D9%88%D8%B1-2014.pdf')),
 dict(id='civil-131-1948', file='civil-131-1948.pdf',
      t={'ar':'القانون المدني رقم 131 لسنة 1948','en':'Civil Code No. 131 of 1948'},
      meta={'ar':'قانون 131 لسنة 1948','en':'Law 131 of 1948'},
      cat={'ar':'القانون المدني','en':'Civil law'},
      d={'ar':'أساس المعاملات المدنية: الالتزامات والعقود، الملكية، الحقوق العينية، والأحكام العامة في الأشخاص والأموال.',
         'en':'The foundation of civil dealings: obligations and contracts, ownership, rights in rem, and the general rules on persons and property.'},
      src=('مصلحة الضرائب المصرية','https://eta.gov.eg/sites/default/files/2024-10/law-131-1948.pdf')),
 dict(id='commercial-17-1999', file='commercial-17-1999.pdf',
      t={'ar':'قانون التجارة رقم 17 لسنة 1999','en':'Commercial Code No. 17 of 1999'},
      meta={'ar':'قانون 17 لسنة 1999','en':'Law 17 of 1999'},
      cat={'ar':'القانون التجاري','en':'Commercial law'},
      d={'ar':'الأعمال التجارية، التاجر والمحل التجاري، السجل التجاري، الشركات، الأوراق التجارية، والعقود التجارية.',
         'en':'Commercial acts, the merchant and the business, the commercial register, companies, negotiable instruments and commercial contracts.'},
      src=('مصلحة الضرائب المصرية','https://eta.gov.eg/sites/default/files/2024-10/law-17-1999.pdf')),
 dict(id='criminal-procedure-150-1950', file='criminal-procedure-150-1950.pdf',
      t={'ar':'قانون الإجراءات الجنائية رقم 150 لسنة 1950','en':'Criminal Procedure Code No. 150 of 1950'},
      meta={'ar':'قانون 150 لسنة 1950','en':'Law 150 of 1950'},
      cat={'ar':'الإجراءات الجنائية','en':'Criminal procedure'},
      d={'ar':'إجراءات التحقيق والمحاكمة الجنائية: القبض والتفتيش، الاستدلال والتحقيق، المحاكمة، والطعن في الأحكام.',
         'en':'Criminal investigation and trial procedure: arrest and search, evidence and investigation, trial, and appeals.'},
      src=('نص القانون (نسخة منشورة)','https://hamdykhalifa.com/wp-content/uploads/2021/04/%D9%82%D8%A7%D9%86%D9%88%D9%86-%D8%A7%D9%84%D8%A5%D8%AC%D8%B1%D8%A7%D8%A1%D8%A7%D8%AA-%D8%A7%D9%84%D8%AC%D9%86%D8%A7%D8%A6%D9%8A%D8%A9-%D8%B1%D9%82%D9%85-150-%D9%84%D8%B3%D9%86%D8%A9-1950.pdf')),
]
TX = {
 'ar': dict(title='مكتبة القوانين', lead='نصوص القوانين المصرية الأساسية: اقرأها هنا في الصفحة، أو حمّلها PDF. النصوص من مصادرها المنشورة، والمرجع دائمًا هو الجريدة الرسمية.',
            read='اقرأ في الصفحة', dl='تحميل PDF', src='المصدر', prev='السابق', nxt='التالي',
            loading='جاري تحميل الصفحة...', fail='مش قادر أعرض الملف هنا. حمّله من الزرار فوق.',
            note='النسخ المرفوعة للقراءة والمراجعة. أي تعديل لاحق على القانون منشور في الجريدة الرسمية.'),
 'en': dict(title='Law library', lead='The core Egyptian statutes: read them in the page, or download the PDF. Texts come from their published sources; the Official Gazette is always the reference.',
            read='Read in page', dl='Download PDF', src='Source', prev='Previous', nxt='Next',
            loading='Loading page...', fail='The file cannot be shown here. Use the download button above.',
            note='The copies here are for reading and reference. Any later amendment is published in the Official Gazette.'),
}
def tx(L, k):
    d = TX.get(L) or TX['en']
    return d[k]
