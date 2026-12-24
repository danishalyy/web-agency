from pathlib import Path
from urllib.parse import urlparse
from bs4 import BeautifulSoup
from xml.etree import ElementTree as ET
import json,re,sys
p=Path(sys.argv[1])
approved=sum(t.get('approved') is True and not t.get('placeholder') for t in json.loads((Path(__file__).parent/'testimonials.json').read_text()))
assert not (p/'testimonials-preview').exists(),'Placeholder preview is inside a live build'
urls={x.text for x in ET.parse(p/'sitemap.xml').iterfind('.//{*}loc')}
titles=set();descs=set();links={};index=set();redirects=0
for f in p.rglob('index.html'):
 soup=BeautifulSoup(f.read_text(),'html.parser')
 path='/'+str(f.relative_to(p))[:-10]
 if soup.select_one('meta[http-equiv]'):
  assert 'noindex' in soup.select_one('meta[name="robots"]')['content']
  assert (p/soup.a['href'][1:]/'index.html').exists()
  redirects+=1;continue
 main=soup.main
 assert len(soup.select('h1'))==1 and main and soup.title.text not in titles,(path,soup.title)
 titles.add(soup.title.text)
 assert not re.search('[$£][0-9]|[Ff]ictional review|synthetic voice|[Pp]er month for',soup.get_text()),path
 # Placeholder quotes belong in source/preview only. Public pages show approved testimonials or nothing.
 assert not soup.select('.slot') and 'Placeholder' not in soup.get_text(),path
 assert len(soup.select('.clients li'))==(approved if path in ('/','/studio/') else 0),path
 assert len(soup.select('link[rel="canonical"]'))==1
 u='https://stackwebstudio.com'+path
 assert soup.select_one('link[rel="canonical"]')['href']==u
 assert soup.select_one('meta[property="og:url"]')['content']==u
 desc=soup.select_one('meta[name="description"]')['content']
 assert desc and desc not in descs
 descs.add(desc)
 data=json.loads(soup.select_one('script[type="application/ld+json"]').string)
 assert data['@graph'][-1]['url']==u and not re.search('AggregateRating|Review|Offer"',str(data))
 if 'noindex' not in soup.select_one('meta[name="robots"]')['content']:index.add(u)
 links[path]=set()
 for img in soup.select('img[srcset],source[srcset]'):
  for candidate in img['srcset'].split(','):
   asset=candidate.strip().split()[0]
   assert (p/asset.lstrip('/')).is_file(),(path,asset)
 for a in soup.select('[src],[href],[data-src],[data-wide],[data-tall]'):
  for value in {a.get(x) for x in ('href','src','data-src','data-wide','data-tall')}-{None}:
   target=urlparse(value)
   if target.scheme=='mailto':continue
   if target.fragment:
    destination=BeautifulSoup((p/target.path.lstrip('/')/'index.html').read_text(),'html.parser') if target.path else soup
    assert destination.find(id=target.fragment)
   if not target.path:continue
   dest=p/target.path.lstrip('/')
   if dest.is_dir():dest=dest/'index.html'
   assert dest.is_file(),(f,dest)
   if a.name=='a':links[path].add(target.path)
assert index==urls,(index-urls,urls-index)
discovered={'/'}
for i in range(5):discovered.update(set().union(*(links.get(k,set()) for k in list(discovered))))
assert discovered==set(links),(set(links))^discovered
assert 'Sitemap: https://stackwebstudio.com/sitemap.xml' in (p/'robots.txt').read_text()
print('PASS',len(titles),'pages',len(index),'sitemap entries',redirects,'legacy redirects',len(discovered),'reachable pages')
