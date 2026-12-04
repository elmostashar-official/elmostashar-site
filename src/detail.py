# -*- coding: utf-8 -*-
"""Google-Play-shaped detail pages in El Mostashar branding: book and app.

Section order mirrors Google Play's own pages; content is ours, placeholders say so.
"""
import html

E = html.escape

TX = {
 'ar': dict(
   book='كتاب', app='تطبيق', rating='التقييم', noratings='لسه مفيش تقييمات',
   format='الصيغة واللغة', price='السعر', download='تحميل مجاني', buy='شراء',
   desc='الوصف', about='عن الكتاب', pages='عدد الصفحات', publisher='الناشر', language='اللغة',
   isbn='ISBN', reviews='التقييمات والمراجعات', noreviews='مفيش مراجعات لسه. كن أول من يقيّم.',
   more_from='المزيد من نفس الناشر', similar='كتب مشابهة',
   aboutapp='عن التطبيق', version='الإصدار', size='الحجم', platform='المنصة',
   downloads='التحميلات', install='تثبيت', whatsnew='الجديد في هذا الإصدار',
   safety='الأمان والبيانات', screens='صور من التطبيق', similarapps='تطبيقات مشابهة',
   soon='قريبًا', draftnote='الصفحة دي تجريبية لحد ما المنتج النهائي ينشر.',
   nocover='الغلاف هيتضاف قريبًا', developer='المطوّر', free='مجاني', pages_unit='صفحة',
   data_note='مفيش جمع بيانات شخصية. التحميل مباشر من دومين المستشار.',
   similar_empty='مفيش منتجات تانية هنا لسه.'),
 'en': dict(
   book='Book', app='App', rating='Rating', noratings='No ratings yet',
   format='Format and language', price='Price', download='Free download', buy='Buy',
   desc='Description', about='About this book', pages='Page count', publisher='Publisher', language='Language',
   isbn='ISBN', reviews='Ratings and reviews', noreviews='No reviews yet. Be the first.',
   more_from='More from this publisher', similar='Similar books',
   aboutapp='About this app', version='Version', size='Size', platform='Platform',
   downloads='Downloads', install='Install', whatsnew="What's new",
   safety='Data safety', screens='Screenshots', similarapps='Similar apps',
   soon='Coming soon', draftnote='Placeholder page until the final product ships.',
   nocover='Cover coming soon', developer='Developer', free='Free', pages_unit='pages',
   data_note='No personal data collected. Downloads come from the El Mostashar domain.',
   similar_empty='No other products here yet.'),
}


def t(L, k):
    return (TX.get(L) or TX['ar']).get(k) or TX['ar'].get(k, k)


def pick(d, L):
    if isinstance(d, dict):
        return d.get(L) or d.get('ar') or ''
    return d or ''


def stars(rating, count, L):
    if not count:
        return f'<span class="rate"><span class="stars empty">☆☆☆☆☆</span> <span class="note">{E(t(L, "noratings"))}</span></span>'
    full = int(round(rating))
    return (f'<span class="rate"><span class="stars">{"★" * full}{"☆" * (5 - full)}</span> '
            f'<b>{rating:.1f}</b> <span class="note">({count})</span></span>')


def _price_line(p, L):
    if p.get('free') or p.get('price') == 0:
        return f'<div class="price free">{E(t(L, "free"))}</div>'
    if p.get('price') is None:
        return f'<div class="price">{E("السعر عند الطلب" if L == "ar" else "Price on request")}</div>'
    return f'<div class="price">{p["price"]} {E("ج.م" if L == "ar" else "EGP")}</div>'


def _cta(p, L):
    out = []
    if p.get('file'):
        pages = p.get('pages')
        label = t(L, 'download') + (f' ({pages} {t(L, "pages_unit")})' if pages else '')
        out.append(f'<a class="btn big" href="{E(p["file"])}" download rel="noopener">{E(label)}</a>')
    elif p.get('draft'):
        out.append(f'<span class="btn big ghost" aria-disabled="true">{E(t(L, "soon"))}</span>')
    else:
        out.append(f'<button type="button" class="btn big add" data-id="{E(p["id"])}" '
                   f'data-title="{E(pick(p["title"], L))}" data-kind="{E(p.get("kind", ""))}" '
                   f'data-price="{E(_price_line(p, L))}">{E(t(L, "buy"))}</button>')
    if p.get('old_file'):
        out.append(f'<a class="btn ghost" href="{E(p["old_file"])}" download rel="noopener">{E(pick(p.get("old_label"), L) or "0.1")}</a>')
    return ''.join(out)


def _card(L, p, href):
    cover = (f'<img class="thumb" src="{E(p["cover"])}" alt="" loading="lazy">' if p.get('cover')
             else f'<div class="thumb ph">{E(t(L, "nocover"))}</div>')
    return (f'<a class="card gcard" href="{href}">{cover}'
            f'<h3>{E(pick(p["title"], L))}</h3>'
            f'<p>{E(pick(p.get("desc"), L))}</p></a>')


def book_detail_body(L, p, fn, siblings=(), more_from=(), href_of=None):
    """Book page in Google Play's section order, El Mostashar branding."""
    title = pick(p['title'], L)
    author = p.get('author_name') or ('أحمد سامي' if L == 'ar' else 'Ahmed Sami')
    publisher = p.get('publisher') or ('المستشار' if L == 'ar' else 'El Mostashar')
    lang = p.get('language') or ('العربية' if L == 'ar' else 'Arabic')
    fmt = p.get('format') or ('PDF' if p.get('file') else '—')
    cover = (f'<img class="cover" src="{E(p["cover"])}" alt="{E(title)}">' if p.get('cover')
             else f'<div class="cover ph">{E(t(L, "nocover"))}</div>')
    rows = [(t(L, 'pages'), f'{p.get("pages", "—")} {t(L, "pages_unit")}'),
            (t(L, 'publisher'), publisher),
            (t(L, 'language'), lang),
            (t(L, 'format'), fmt)]
    if p.get('isbn'):
        rows.append((t(L, 'isbn'), p['isbn']))
    details = ''.join(f'<div class="drow"><dt>{E(k)}</dt><dd>{E(str(v))}</dd></div>' for k, v in rows)
    feats = pick(p.get('features'), L) or []
    feat_html = ('<ul class="pfeat">' + ''.join(f'<li>{E(f)}</li>' for f in feats) + '</ul>') if feats else ''
    more = ''
    if more_from:
        more = (f'<section class="gsec"><h2>{E(t(L, "more_from"))}</h2><div class="grow">'
                + ''.join(_card(L, x, href_of(x) if href_of else '#') for x in more_from) + '</div></section>')
    sim = (f'<section class="gsec"><h2>{E(t(L, "similar"))}</h2><div class="grow">'
           + ''.join(_card(L, x, href_of(x) if href_of else '#') for x in siblings) + '</div></section>') \
        if siblings else f'<section class="gsec"><h2>{E(t(L, "similar"))}</h2><p class="note">{E(t(L, "similar_empty"))}</p></section>'
    return f'''<article class="gplay" lang="{L}" dir="{'rtl' if L == 'ar' else 'ltr'}">
<header class="ghead">
  {cover}
  <div class="gmeta">
    <h1>{E(title)}</h1>
    <p class="gauthor">{E(author)}</p>
    {stars(p.get('rating') or 0, p.get('rating_count') or 0, L)}
    <p class="gfmt">{E(fmt)} · {E(lang)} · {E(str(p.get('pages', '')))} {E(t(L, 'pages_unit')) if p.get('pages') else ''}</p>
    {_price_line(p, L)}
    <div class="gcta">{_cta(p, L)}</div>
    {('<p class="note">' + E(t(L, 'draftnote')) + '</p>') if p.get('draft') else ''}
  </div>
</header>
<section class="gsec"><h2>{E(t(L, 'desc'))}</h2><p>{E(pick(p.get('desc'), L))}</p>{feat_html}</section>
<section class="gsec"><h2>{E(t(L, 'about'))}</h2><dl class="dlist">{details}</dl></section>
<section class="gsec"><h2>{E(t(L, 'reviews'))}</h2><p class="note">{E(t(L, 'noreviews'))}</p></section>
{more}
{sim}
</article>'''


def app_detail_body(L, p, fn, siblings=(), href_of=None, dev_href='#'):
    """App page in Google Play's section order, El Mostashar branding."""
    title = pick(p['title'], L)
    dev = p.get('developer_name') or ('المستشار' if L == 'ar' else 'El Mostashar')
    icon = (f'<img class="appicon" src="{E(p["cover"])}" alt="{E(title)}">' if p.get('cover')
            else f'<div class="appicon ph">{E(title[:1])}</div>')
    shots = p.get('screenshots') or []
    shot_html = ('<div class="shots">' + ''.join(f'<img src="{E(s)}" alt="" loading="lazy">' for s in shots) + '</div>') \
        if shots else f'<p class="note">{E("صور التطبيق هتتضاف قريبًا" if L == "ar" else "Screenshots coming soon")}</p>'
    rows = [(t(L, 'version'), p.get('version') or '—'),
            (t(L, 'size'), p.get('size') or '—'),
            (t(L, 'platform'), p.get('platform_label') or p.get('platform') or '—'),
            (t(L, 'downloads'), p.get('downloads') or '0')]
    details = ''.join(f'<div class="drow"><dt>{E(k)}</dt><dd>{E(str(v))}</dd></div>' for k, v in rows)
    sim = (f'<section class="gsec"><h2>{E(t(L, "similarapps"))}</h2><div class="grow">'
           + ''.join(_card(L, x, href_of(x) if href_of else '#') for x in siblings) + '</div></section>') \
        if siblings else f'<section class="gsec"><h2>{E(t(L, "similarapps"))}</h2><p class="note">{E(t(L, "similar_empty"))}</p></section>'
    return f'''<article class="gplay" lang="{L}" dir="{'rtl' if L == 'ar' else 'ltr'}">
<header class="ghead">
  {icon}
  <div class="gmeta">
    <h1>{E(title)}</h1>
    <p class="gauthor"><a href="{E(dev_href)}">{E(dev)}</a></p>
    {stars(p.get('rating') or 0, p.get('rating_count') or 0, L)}
    <p class="gfmt">{E(p.get('downloads') or '0')} {E(t(L, 'downloads'))} · {E(p.get('platform_label') or p.get('platform') or '')}</p>
    {_price_line(p, L)}
    <div class="gcta">{_cta(p, L)}</div>
    {('<p class="note warnbox">' + E(pick(p.get('warn'), L)) + '</p>') if p.get('warn') else ''}
    {('<p class="note">' + E(t(L, 'draftnote')) + '</p>') if p.get('draft') else ''}
  </div>
</header>
<section class="gsec"><h2>{E(t(L, 'screens'))}</h2>{shot_html}</section>
<section class="gsec"><h2>{E(t(L, 'desc'))}</h2><p>{E(pick(p.get('desc'), L))}</p></section>
<section class="gsec"><h2>{E(t(L, 'whatsnew'))}</h2><p>{E(pick(p.get('whats_new'), L) or '—')}</p></section>
<section class="gsec"><h2>{E(t(L, 'safety'))}</h2><p>{E(t(L, 'data_note'))}</p></section>
<section class="gsec"><h2>{E(t(L, 'aboutapp'))}</h2><dl class="dlist">{details}</dl></section>
<section class="gsec"><h2>{E(t(L, 'reviews'))}</h2><p class="note">{E(t(L, 'noreviews'))}</p></section>
{sim}
</article>'''
