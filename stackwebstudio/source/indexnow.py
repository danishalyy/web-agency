"""Run manually after deployment to notify IndexNow of indexable URLs."""
import json
import xml.etree.ElementTree as ET
from urllib.request import Request, urlopen
from pathlib import Path
from urllib.parse import urlsplit
import re
host='stackwebstudio.com'
root='https://'+host
public=Path(__file__).resolve().parents[1]/'public'
file,=[p for p in public.glob('*.txt') if re.fullmatch(r'[0-9a-f]{32}',p.stem)]
key=file.stem
key_location=root+'/'+file.name
with urlopen(key_location,timeout=18) as f:
 if f.read().decode().strip()!=key:raise RuntimeError('IndexNow verification file is not live')
with urlopen(root+'/sitemap.xml',timeout=18) as f:
 urls=[e.text for e in ET.parse(f).iterfind('.//{*}loc')]
if not urls or any(urlsplit(u).netloc!=host for u in urls): raise RuntimeError('Unexpected sitemap')
body=json.dumps({'host':host,'key':key,'keyLocation':key_location,'urlList':urls}).encode()
req=Request('https://api.indexnow.org/indexnow',data=body,headers={'Content-Type':'application/json; charset=utf-8'})
with urlopen(req,timeout=30) as f:
 print('IndexNow HTTP',f.status,'for',len(urls),'URLs')
