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
'':('WordPress & Web Development Agency','Stack Web Studio builds WordPress sites, online stores and custom web apps for US and UK businesses. Explore our process, hosting and ongoing support.'),
'services':('Website Design & Development Services','Compare WordPress development, website redesigns, custom applications, managed hosting and maintenance. See what each service includes and how to get an estimate.'),
'services/wordpress':('WordPress Development Services | US & UK','Get a WordPress site your team can edit. We build custom blocks, migrate content, configure editor permissions and test redirects before launch.'),
'services/web-design':('Small Business Website Development','Plan a business website, redesign or ecommerce store with mobile layouts, working forms and clear navigation. See what’s included and request a tailored quote.'),
'services/software':('Custom Web App Development & Customer Portals','Replace manual booking and reporting tasks with a custom web application. Explore how we plan workflows, user roles, integrations and offline access.'),
'services/hosting':('Managed Website Hosting & Migration Services','Move an existing site with a tested migration plan. Stack Web Studio handles DNS checks, backups, monitoring and recovery for business websites.'),
'services/support':('Website Maintenance & WordPress Support','Choose ongoing maintenance for WordPress or an existing business website. Get software updates, fixes, testing and a clear record of changes.'),
'work':('Website Design Concepts & Software Case Study','Open five working concept sites for a restaurant, store, architect, garden designer and photographer, then see inside our own SafariOS lodge software.'),
'work/safarios':('SafariOS Lodge Management Software | Case Study','Explore our in-development lodge software through desktop and mobile screens for room status, staff tasks, vehicle management and offline work.'),
'studio':('About Our Web Design & Development Studio','Meet the roles behind Stack Web Studio and see how we plan, design, build and support websites for businesses in the US and UK.'),
'contact':('Request a Website or WordPress Development Quote','Tell Stack Web Studio about your website, app or maintenance needs. Share your site URL and goals to start a discussion about scope and costs.'),
'insights':('WordPress, Web Design & Development Guides','Practical answers for teams choosing WordPress, comparing website quotes, planning a redesign or checking a launch. Read the Stack Web Studio journal.'),
'insights/handover':('Website Launch Checklist | Forms, Content & Links','Run three practical checks before launch. Test a real enquiry, make a content update and follow an old link to its new destination.'),
'insights/offline':('Offline Web Apps | Queued vs Synced Data','Learn how to check if a change was saved on your device or the server, test a weak connection and handle conflicting updates.'),
'insights/checkout':('Ecommerce Checkout Testing | Product Variants','Test whether two variations of a product stay distinct from the cart through to fulfilment with a simple coffee order example.'),
'insights/wordpress-website-cost':('How Much Does a WordPress Website Cost?','See how templates, migration, integrations and ongoing support affect a WordPress quote. Use a sample scope to compare estimates for a US or UK business.'),
'insights/wordpress-vs-custom':('WordPress vs Custom Website Development','Compare WordPress and custom web apps for sites, customer portals and bookings. Follow a practical example to decide when a hybrid approach makes sense.'),
'insights/website-redesign-checklist':('Website Redesign Checklist | Content, SEO & Launch','Use this website redesign checklist to map old URLs, preserve search visibility, test important actions and review results after the switch.'),
'testimonials':('Share Feedback | Stack Web Studio','Worked with Stack Web Studio? Share your feedback in a voice note or a written message. Nothing is published without your approval.'),
'privacy':('Privacy Policy','Learn how Stack Web Studio handles email enquiries, on-device voice recordings and website requests, and how to contact us about your data.')}
skip={'privacy','testimonials'}
names={'':'Home','services':'Services','work':'Work','insights':'Journal','studio':'Studio','contact':'Contact'}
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
 kind={'studio':'AboutPage','contact':'ContactPage','services':'CollectionPage','insights':'CollectionPage','work':'CollectionPage'}.get(k,'WebPage')
 page={'@type':kind,'@id':loc+'#page','name':heading,'description':desc,'url':loc,'inLanguage':'en','isPartOf':site,'publisher':company}
 article=k.startswith('insights/') or k=='work/safarios'
 service=k.startswith('services/')
 if k:
  chain=['']+([k.split('/')[0]] if '/' in k else [])+[k]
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
