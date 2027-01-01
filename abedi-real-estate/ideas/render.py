"""Append a checked idea to ideas.json, then run python3 render.py. Never put leads here."""
import json, re, html
from pathlib import Path
p=Path(__file__).parent
data=json.loads((p/'ideas.json').read_text())
ids=set()
cards=[]; options=[]
e=html.escape
for i,d in enumerate(data,1):
    assert re.fullmatch('[a-z][a-z0-9-]{1,59}',d['id']) and d['id'] not in ids
    ids.add(d['id'])
    assert d['color'] in ('blue','green','gold','purple','teal') and re.fullmatch(r'\.\./world/[a-z0-9-]+/',d['article'])
    assert d['source'].startswith('https://')
    assert all(d[k].strip() for k in ('headline','question','story','income','start','benefit','model','country','category'))
    num=str(i).zfill(2).translate(str.maketrans('0123456789','۰۱۲۳۴۵۶۷۸۹'))
    cards.append(f'''<article class="idea-card {e(d['color'])}" id="idea-{e(d['id'])}">
<div class="idea-index"><span class="index-num">{num}</span><span>{e(d['category'])}</span><bdi>{e(d['model'])} · {e(d['country'])}</bdi></div>
<div class="idea-copy"><h3>{e(d['headline'])}</h3><p class="question">{e(d['question'])}</p><p>{e(d['story'])}</p><dl><div><dt>مسیر درآمد</dt><dd>{e(d['income'])}</dd></div><div><dt>از کجا شروع کنیم؟</dt><dd>{e(d['start'])}</dd></div></dl></div>
<div class="idea-action"><span class="benefit-label">منفعت مشتری</span><p>{e(d['benefit'])}</p><button class="button choose" type="button" data-idea="{e(d['id'])}">این ایده را بررسی کنیم</button><a class="source" href="{e(d['article'])}">داستان کامل {e(d['model'])}</a><a class="source official" href="{e(d['source'])}" rel="noopener noreferrer">وب‌سایت مرجع</a></div></article>''')
    options.append(f'<option value="{e(d["id"])}">{e(d["category"])} · {e(d["model"])}</option>')
f=p/'index.html'; s=f.read_text()
s=re.sub(r'(?<=<!-- IDEAS_LIST_START -->).*?(?=<!-- IDEAS_LIST_END -->)','\n'+'\n'.join(cards)+'\n',s,flags=re.S)
s=re.sub(r'(?<=<!-- IDEAS_OPTIONS_START -->).*?(?=<!-- IDEAS_OPTIONS_END -->)',''.join(options),s,flags=re.S)
s=s.replace('<span class="window-count">۰۵</span>',f'<span class="window-count">{str(len(data)).translate(str.maketrans("0123456789","۰۱۲۳۴۵۶۷۸۹"))}</span>')
f.write_text(s)
