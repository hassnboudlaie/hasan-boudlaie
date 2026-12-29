"""Public asking prices only. No account data, contact fields or ad descriptions."""
import re, json, html, time, datetime as dt, urllib.request as req, urllib.parse as u
from urllib.robotparser import RobotFileParser
from pathlib import Path
from collections import Counter
import concurrent.futures as cf
NOW=dt.datetime.now(dt.timezone.utc)
stamp=NOW.isoformat().replace('+00:00','Z')
Z='www.zoomila.com'
S='www.sheypoor.com'
D='divar.ir'
sites={Z:'زومیلا',S:'شیپور',D:'دیوار'}
paths={D:['/s/tehran/buy-apartment'],S:['/s/tehran/'+x+'houses-apartments-for-sale' for x in ('','punak/','saadat-abad/','tajrish/','tehransar/','central-jannat-abad/','pasdaran/','north-chitgar/','shahran/','marzdaran/','sadeghiyeh/')],Z:['/property-for-sale/apartment/'+x+'.html' for x in ('tehran','pardis','andisheh','tehran-ostan','tehran/pvnk','tehran/tjrish','tehran/saadat-abad','tehran/chitgr-jnvbi')]}
def clean(s):
    return ' '.join(html.unescape(re.sub('<[^>]*>',' ',s)).split()).translate(str.maketrans('۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩٬','01234567890123456789,'))
def parse(host,body):
    for part in re.split(r'<h2\b',body,flags=re.I)[1:] if host==Z else re.split(r'<a\s',body,flags=re.I)[1:]:
        block=part.split('</h2>' if host==Z else '</a>')[0]
        href=re.search(r'''href=["']([^"']+)''',block)
        if not href:continue
        url=u.unquote(u.urljoin('https://'+host,html.unescape(href[1]))).split('?')[0]
        if not url.startswith('https://'+host+('/adp/as/' if host==Z else '/v/')) or re.search(r'[<>"\\\s]|09[0-9]{9}',url):continue
        t=clean(block.partition('>')[2])
        if re.search('وام|امتیاز|معاوضه|اقساط|زمین|ویلایی|مشارکت|کلنگی|پیش.?فروش',t):continue
        size=re.search(r'(?<!\d)(\d{2,3})\s*متر',t)
        costs=re.findall(r'(?<![\d,])(\d{1,3}(?:,\d{3}){3,4})(?![\d,])',clean(part) if host==Z else t)
        if not size or not costs:continue
        size=int(size[1]);price=int(costs[0].replace(',',''))/1e6
        if not 25<=size<=600 or not 35<=price/size<=2000 or price<1000:continue
        if host==Z:
            loc=re.search(r' در (.*?)(تهران|پردیس|اندیشه|شهریار|پرند|اسلامشهر|ملارد|دماوند)\s*\(',t)
            if not loc:continue
            area=loc[2]+('، '+loc[1].strip() if loc[1].strip() else '')
        else:
            loc=re.search(r'تهران،\s*([^|]+)' if host==S else r' در ([^|]+)$',t.split(costs[0])[-1])
            if not loc:continue
            area='تهران، '+loc[1].strip().removesuffix(' پله')
        area=area.replace('‌',' ').replace('سعادت آباد','سعادت‌آباد').translate(str.maketrans('0123456789','۰۱۲۳۴۵۶۷۸۹'))
        if len(area)>48 or re.search(r'\d{5}|تومان|پیش|[<>]',area):continue
        room=re.search(r'(?<!\d)([1-6]|یک|دو|سه|چهار|پنج|تک)\s*خواب',t)
        rooms={'یک':1,'دو':2,'سه':3,'چهار':4,'پنج':5,'تک':1}.get(room[1],room[1]) if room else 0
        features=[f for f in ('پارکینگ','آسانسور','انباری') if re.search(r'>\s*'+f+r'\s*<',part)] if host==Z else []
        yield dict(source=sites[host],url=url,area=area,size=size,price=price,rooms=int(rooms),features=features,observed=stamp)
agent='BoudlaieAbediIndex/1.0'
class NoRedirect(req.HTTPRedirectHandler):
    def redirect_request(self,*a):return None
def get(url):
    with req.build_opener(NoRedirect).open(req.Request(url,headers={'User-Agent':agent}),timeout=10) as res:
        return res.read(5000000).decode('utf8','replace')
def collect(host):
    root='https://'+host
    rules=RobotFileParser()
    try:rules.parse(get(root+'/robots.txt').splitlines())
    except req.HTTPError as ex:
        if ex.code!=404:return []
        rules.parse([])
    except Exception:return []
    out=[]
    for path in paths[host]:
        if not rules.can_fetch(agent,root+path):continue
        time.sleep(max(2,rules.crawl_delay(agent) or 0))
        try:out.extend(parse(host,get(root+path)))
        except req.HTTPError as ex:
            if ex.code in (403,429):break
        except Exception:continue
    return out
if __name__=='__main__':
    dest=Path(__file__).with_name('market.json')
    old=json.loads(dest.read_text())['items']
    with cf.ThreadPoolExecutor(3) as pool:
        fresh=sum(pool.map(collect,sites),[])
    print('Parsed by provider:',Counter(p['source'] for p in fresh))
    if not fresh:raise SystemExit('No usable new observations. Previous index preserved.')
    rows=[];seen=set()
    for p in fresh+old:
        if NOW-dt.datetime.fromisoformat(p['observed'].replace('Z','+00:00'))>dt.timedelta(days=7):continue
        key=(p['area'],p['size'],p['price'])
        if key in seen or p['url'] in seen:continue
        seen.update((key,p['url']));rows.append(p)
    dest.write_text(json.dumps(dict(updated=stamp,items=rows),ensure_ascii=False,separators=(',',':')))
