"""Shared metadata for the canonical production site."""
import json
from html import escape as esc
from pathlib import Path
from xml.etree import ElementTree as ET
BASE='https://stackwebstudio.com'
brand='Stack Web Studio'
def url(path):return BASE+'/'+(path.strip('/')+'/' if path.strip('/') else '')
pages={}
meta={
'':('WordPress & Web Development Agency','We build WordPress sites, online shops and custom web apps for businesses in the US and UK, then look after them. See how we work and what we can help with.'),
'services':('Website Design & Development Services','WordPress, website redesigns, custom web apps, hosting and maintenance. See what you get with each service, how a project goes and what affects the price.'),
'services/wordpress':('WordPress Development Services | US & UK','Get a WordPress site your own team can update. We build the editor around your content, move everything across and make sure your old links still work.'),
'services/web-design':('Small Business Website Development','Need a new business website, a redesign or an online store? We make sites that work well on a phone, with forms that work. See what’s included.'),
'services/software':('Custom Web App Development & Customer Portals','Replace the spreadsheet everyone depends on with a booking tool, customer portal or custom web app. See how we plan, build and test it with your team.'),
'services/hosting':('Managed Website Hosting & Migration Services','We move your site safely, keep backups, watch for downtime and give you someone to call. See how a move works and what happens to your email.'),
'services/support':('Website Maintenance & WordPress Support','Updates, fixes and small improvements for WordPress and other business websites, with a clear record of everything we change.'),
'work/safarios':('SafariOS Lodge Management Software | Case Study','Take a look at the lodge software we’re building, with real development screens for rooms, tasks, vehicles and working without a signal.'),
'studio':('About Our Web Design & Development Studio','We’re a remote studio making websites and web apps for businesses in the US and UK. Find out who does what and what we promise on every project.'),
'contact':('Request a Website or WordPress Development Quote','Tell us about your website, app or the job that takes up too much of your day. Send a link and we’ll ask a few questions, then put together a quote.'),
'insights':('WordPress, Web Design & Development Guides','Plain advice on what a website costs, whether you need WordPress or a custom app, how to plan a redesign and what to check before launch.'),
'insights/handover':('Website Launch Checklist | Forms, Content & Links','Three quick things to try before your new website goes live. Send a real enquiry, change something yourself and click an old link.'),
'insights/offline':('Offline Web Apps | Queued vs Synced Data','A note saved on your phone isn’t always saved for your team. How to tell the difference, test a bad connection and handle clashing edits.'),
'insights/checkout':('Ecommerce Checkout Testing | Product Variants','Order two bags of the same coffee with different grinds and see what your online shop does. A simple test for product options, from basket to packing slip.'),
'insights/wordpress-website-cost':('How Much Does a WordPress Website Cost?','What makes one WordPress quote higher than another? How layouts, content, connections and running costs add up, with a sample brief you can copy.'),
'insights/wordpress-vs-custom':('WordPress vs Custom Website Development','When WordPress is enough, when a custom web app makes sense and when you need both. Includes a simple test to try before you decide.'),
'insights/website-redesign-checklist':('Website Redesign Checklist | Content, SEO & Launch','What to check before, during and after a website redesign so you don’t lose search traffic, break old links or miss enquiries.'),
'testimonials':('Share Feedback | Stack Web Studio','Worked with Stack Web Studio? Leave a voice note or write a few lines. We won’t publish anything until you’ve approved it.'),
'privacy':('Privacy Policy','What Stack Web Studio does with your emails, voice recordings and site visits, and how to ask us about your data.')}
skip={'privacy','testimonials'}
names={'':'Home','services':'Services','insights':'Journal','studio':'Studio','contact':'Contact'}
def metadata(k,title,email):
 heading,desc=meta[k]
 name=heading if brand in heading else heading+' | '+brand
 loc=url(k)
 pages[k]=loc
 robots='noindex,follow' if k in skip else 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1'
 company={'@id':BASE+'/#studio'}
 site={'@id':BASE+'/#website'}
 org={**company,'@type':'Organization','name':brand,'url':BASE+'/','email':email,'logo':BASE+'/media/brand.png','areaServed':[{'@type':'Country','name':country} for country in ['United States','United Kingdom']]}
 graph=[org,{**site,'@type':'WebSite','name':brand,'url':BASE+'/','publisher':company,'inLanguage':'en'}]
 kind={'studio':'AboutPage','contact':'ContactPage','services':'CollectionPage','insights':'CollectionPage'}.get(k,'WebPage')
 page={'@type':kind,'@id':loc+'#page','name':heading,'description':desc,'url':loc,'inLanguage':'en','isPartOf':site,'publisher':company}
 article=k.startswith('insights/') or k=='work/safarios'
 service=k.startswith('services/')
 if k:
  chain=['']+([k.split('/')[0]] if k.split('/')[0] in names else [])+[k]
  crumbs={'@type':'BreadcrumbList','@id':loc+'#path','itemListElement':[{'@type':'ListItem','position':i+1,'name':names.get(key,title),'item':url(key)} for i,key in enumerate(chain)]}
  graph.append(crumbs);page['breadcrumb']={'@id':loc+'#path'}
 if service or article:
  entity={'@type':'Service' if service else 'Article','@id':loc+'#subject','url':loc,'name':title,'description':desc,'mainEntityOfPage':{'@id':page['@id']}}
  if service: entity.update(provider=company,serviceType=title,areaServed=org['areaServed'])
  else: entity.update(headline=title,author=company,publisher=company,image=BASE+'/media/share.jpg',inLanguage='en')
  graph.append(entity);page['mainEntity']={'@id':entity['@id']}
 graph.append(page)
 ld=json.dumps({'@context':'https://schema.org','@graph':graph},ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
 tags={'description':desc,'robots':robots,'twitter:card':'summary_large_image','twitter:title':name,'twitter:description':desc,'twitter:image':BASE+'/media/share.jpg','og:title':name,'og:type':'article' if article else 'website','og:url':loc,'og:site_name':brand,'og:description':desc,'og:image':BASE+'/media/share.jpg','og:image:width':'1200','og:image:height':'630','og:image:alt':'Stack Web Studio, WordPress and web development'}
 return f'<title>{esc(name)}</title><link rel="canonical" href="{loc}">'+''.join(f'<meta {"property" if key.startswith("og:") else "name"}="{key}" content="{esc(value)}">' for key,value in tags.items())+f'<script type="application/ld+json">{ld}</script>'
def publish_files():
 assert pages.keys()==meta.keys(),pages.keys()^meta.keys()
 tree=ET.Element('urlset',xmlns='http://www.sitemaps.org/schemas/sitemap/0.9')
 for k in sorted(pages.keys()-skip):
  ET.SubElement(ET.SubElement(tree,'url'),'loc').text=pages[k]
 ET.indent(tree)
 ET.ElementTree(tree).write('sitemap.xml',encoding='utf-8',xml_declaration=True)
 Path('robots.txt').write_text('User-agent: *\nAllow: /\n\nSitemap: '+BASE+'/sitemap.xml\n')
