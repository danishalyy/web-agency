from pathlib import Path
from urllib.parse import urlparse
from bs4 import BeautifulSoup
from xml.etree import ElementTree as ET
import json,re,sys
p=Path(sys.argv[1])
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
 if path in ('/','/testimonials/'):
  section=soup.select_one('#reviews[data-nosnippet]')
  assert 'fictional names, reviews and ratings' in section.p.get_text()
  assert len(section.select('.reviewCard'))==10 and len(section.select('.note audio'))==2
  assert all('sample' in el.get_text().lower() for el in section.select('.reviewCard'))
  assert (p/'testimonials/index.html').read_text().count('id="feedback"')==1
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
 for img in soup.select('img[srcset]'):
  for candidate in img['srcset'].split(','):
   asset=candidate.strip().split()[0]
   assert (p/asset.lstrip('/')).is_file(),(path,asset)
 for a in soup.select('[src],[href],[poster]'):
  target=urlparse(a.get('href') or a.get('src') or a.get('poster'))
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
assert discovered==set(links),set(links)-discovered
assert 'Sitemap: https://stackwebstudio.com/sitemap.xml' in (p/'robots.txt').read_text()
print('PASS',len(titles),'pages',len(index),'sitemap entries',redirects,'legacy redirects',len(discovered),'reachable pages')
