"""Builds every page of the site. Run: python3 -B source/studio.py

Pages go to site/, which Vite builds. Redirect stubs, the sitemap and robots.txt go to public/.
"""
from html import escape
from pathlib import Path
import json
import os
from content import answers, guideLinks, posts, questions, services, steps
from search import metadata, publish_files

root=Path(__file__).resolve().parent
site=root.parent/'site'
os.chdir(root.parent/'public')
mail='hello@stackwebstudio.com'


# Shared parts
def a(path,label,cls='',query=''):
 href='/'+(path.strip('/')+'/' if path else '')+query
 return f'<a{f" class={chr(34)}{cls}{chr(34)}" if cls else ""} href="{href}">{label}</a>'
def btn(path,label,query=''):return a(path,f'<span>{label}</span>','btn',query).replace('<a ','<a data-magnet ')
def link(path,label):return a(path,label,'link')
def faq(items):return '<div class="faq">'+''.join(f'<details><summary>{q}</summary><p>{b}</p></details>' for q,b in items)+'</div>'
def split(title,content,cls=''):return f'<section class="split {cls}"><h2 data-lines>{title}</h2><div>{content}</div></section>'
def opening(title,desc='',extra=''):return f'<section class="opening"><h1 data-lines>{title}</h1>{f"<div><p>{desc}</p>{extra}</div>" if desc else ""}</section>'
def further(pairs):return '<section class="split further"><h2 data-lines>Read next</h2><ul>'+''.join(f'<li>{link(k,n)}</li>' for k,n in pairs)+'</ul></section>'

# Photographs, one per idea, in public/photos/. Each comes in two widths.
shapes={'tall':(1024,1280,640),'land':(1536,1024,768),'wide':(1920,1080,960)}
kinds={'slips':'tall','first-call':'tall','prototype':'tall','fitting-out':'tall','open-door':'tall','scale':'land','tailor':'land','shopfront':'land','handover':'land','savanna':'land','coffee':'land','pigeonholes':'land'}
def photo(name,sizes='100vw',eager=False,attrs=''):
 w,h,small=shapes[kinds.get(name,'wide')]
 return f'''<img{" "+attrs if attrs else ""} src="/photos/{name}.webp" srcset="/photos/{name}-{small}.webp {small}w, /photos/{name}.webp {w}w" sizes="{sizes}" width="{w}" height="{h}" alt=""{" fetchpriority=high" if eager else " loading=lazy"}>'''

brand=a('','<svg viewBox="0 0 37 20" width="37" height="20" aria-hidden="true"><path fill="currentColor" d="M10 0h27v5H10zM5 7.5h27v5H5zM0 15h27v5H0z"/></svg><span>Stack Web Studio</span>','brand')
nav=[('services','Services'),('work/safarios','SafariOS'),('studio','Studio'),('insights','Journal')]
def links(k,extra=()):
 return ''.join(a(p,n).replace('<a ','<a aria-current="page" ' if k==p or k.startswith(p+'/') else '<a ') for p,n in [*nav,*extra])

def header(k):
 return f'''<a class="skip" href="#main">Skip to content</a><header class="bar glass">{brand}<nav aria-label="Main">{links(k)}</nav>{a('contact','Start a project','start')}<button class="menu" aria-haspopup="dialog">Menu</button></header>
<dialog id="nav" class="glass" aria-label="Menu"><div>{brand}<button class="close">Close</button></div><nav>{links(k,[('contact','Contact')])}</nav><a class="link" href="mailto:{mail}">{mail}</a></dialog>'''

def footer(k):
 ask='' if k in ('contact','testimonials') else f'''<section class="ending" data-tone="dark"><video muted loop playsinline preload="none" poster="/photos/film.webp" data-src="/photos/film.mp4" aria-hidden="true" tabindex="-1"></video><div><h2 data-lines>Tell us what’s slowing you&nbsp;down.</h2><p>Send a link to your site or describe the task that takes up too much of your day. We’ll reply with questions, then a written scope.</p>{btn("contact","Start a project")}</div><button type="button" class="motion glass" hidden>Pause film</button></section>'''
 return f'''{ask}<footer data-tone="dark"><p>Stack Web Studio<br>A remote studio for businesses in the US and UK<br><a class="link" href="mailto:{mail}">{mail}</a></p><nav aria-label="Services">{"".join(a("services/"+s[0],s[1]) for s in services)}</nav><nav aria-label="Footer">{links(k,[('contact','Contact')])}</nav><nav aria-label="More">{a('testimonials','Share feedback')}{a('privacy','Privacy')}</nav></footer>'''

def shell(head,k,body,tone='light'):
 return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">{head}<meta name="theme-color" content="{'#141b1e' if tone=='dark' else '#e9ecea'}"><link rel="icon" href="/mark.svg"><link rel="preload" as="font" href="/fonts/hedvig-serif.woff2" type="font/woff2" crossorigin><link rel="preload" as="font" href="/fonts/hanken-grotesk.woff2" type="font/woff2" crossorigin><link rel="stylesheet" href="/src/site.css"><script type="module" src="/src/main.js"></script></head><body data-tone="{tone}">{header(k)}<main id="main">{body}</main>{footer(k)}</body></html>
'''
def page(k,title,body,tone='light'):
 folder=site/k;folder.mkdir(exist_ok=True,parents=True)
 (folder/'index.html').write_text(shell(metadata(k,title,mail),k,body,tone))


# Testimonials. Real ones live in source/testimonials.json and appear on the site once approved is true.
# While that list has nothing approved, the section is left out of every public page.
def player(t):
 return f'''<div class="voice" data-src="{escape(t['audio'])}"><button type="button" aria-label="Play voice note from {escape(t['name'])}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="play" d="M7 4l13 8-13 8z"/><path class="pause" d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg></button><div class="wave"><canvas aria-hidden="true"></canvas><input type="range" min="0" max="100" value="0" step="1" aria-label="Position in voice note from {escape(t['name'])}"></div><time>0:00</time></div>'''
def testimonial(t):
 slot='<p class="slot">Placeholder, not a real review</p>' if t.get('placeholder') else ''
 return f'''<li><figure>{slot}<blockquote><p>{escape(t['quote'])}</p></blockquote>{player(t) if t.get('audio') else ''}<figcaption><b>{escape(t['name'])}</b>{escape(t['role'])}</figcaption></figure></li>'''
def voices(items):
 if not items:return ''
 return f'<section class="clients" id="clients"><h2 data-lines>In our clients’ words</h2><ul>{"".join(map(testimonial,items))}</ul></section>'
entries=json.loads((root/'testimonials.json').read_text())
approved=[t for t in entries if t.get('approved') is True and not t.get('placeholder')]



# Home
hero=f'''<section class="hero" data-tone="dark" data-stage><div class="words"><h1><span><span>Websites your</span></span> <span><span>business can</span></span> <span><span>run on.</span></span></h1><div><p>We design, build and look after WordPress sites, online stores and custom web apps for companies in the US and&nbsp;UK.</p>{btn('contact','Start a project')}</div></div></section>'''
layers=[
 ('restaurant','What your customers see','We sketch their short journey on a phone first. Then we work out where the longer story fits.',[('services/web-design','Website development'),('services/wordpress','WordPress development')]),
 ('keys','What your team works with','Booking tools, customer portals and the software your team uses between shifts.',[('services/software','Custom web app development')]),
 ('servers','What keeps it running','Backups, uptime checks, updates and fixes, with someone to call when something goes wrong.',[('services/hosting','Managed hosting'),('services/support','Website maintenance')])]
story='<section class="story" data-tone="dark" data-stage><div class="pin"><h2>One studio for every&nbsp;layer.</h2><ol>'+''.join(f'<li><figure>{photo(i)}</figure><div class="glass" data-tilt><h3>{t}</h3><p>{d}</p><p class="links">{"".join(link(p,n) for p,n in l)}</p></div></li>' for i,t,d,l in layers)+'</ol></div></section>'
approach='''<section class="approach" data-tone="light"><h2 data-lines>A better website should mean less work for your&nbsp;team.</h2>'''+f'<figure class="near" data-clip>{photo("slips","(max-width: 900px) 84vw, 42vw",attrs="data-drift")}</figure><figure class="far" data-speed="-9">{photo("pigeonholes","(max-width: 900px) 60vw, 32vw")}</figure><dl>'+''.join(f'<div><dt>{h}</dt><dd>{d}</dd></div>' for h,d in [
 ('We start with your inbox','What do customers keep asking before they book? We use those questions to decide where to put prices, availability and the details people usually have to call for.'),
 ('We follow the enquiry','Once someone hits send, where do their details go? We connect your forms to the tools your team already uses, so nobody has to copy the same information twice.'),
 ('We’ll tell you what to skip','If a WordPress plugin can do the job, we’ll show you how. When custom software makes more sense, we’ll explain what it saves you and what it costs to maintain.')])+'</dl></section>'
pictures={'wordpress':'type','web-design':'restaurant','software':'keys','hosting':'servers','support':'watch'}
second={'wordpress':'handover','web-design':'prototype','software':'first-call','hosting':'pigeonholes','support':'fitting-out'}
def index(heading):
 rows=''.join(f'<li><a href="/services/{s[0]}/"><h3>{s[1]}</h3><p>{s[2]}</p>{photo(pictures[s[0]],"(max-width: 900px) 92vw, 80vw")}</a></li>' for s in services)
 return f'<section class="index" data-tone="mist">{heading}<ul>{rows}</ul></section>'
product=f'''<section class="product" data-tone="slate"><div class="scape">{photo("lodge",attrs="data-drift")}</div><h2 data-lines>We build software for ourselves,&nbsp;too.</h2><div class="depth"><img class="back" data-speed="-6" src="/media/sf-tasks.png" width="1440" height="1000" alt="SafariOS task list with priorities, due times and status" loading="lazy"><img class="front" data-speed="-26" src="/media/sf-mobile-tasks.png" width="780" height="1688" alt="The same SafariOS tasks on a phone" loading="lazy"><div class="note" data-speed="-15"><div class="glass" data-tilt><h3>SafariOS</h3><p>Our lodge management software, now in development. It keeps rooms, tasks, guest requests and vehicles in one shared record, and holds selected updates on the device when the signal drops.</p>{link('work/safarios','See inside SafariOS')}</div></div></div></section>'''
process='<section class="process" data-tone="dark"><div class="pin"><h2>From first call to&nbsp;launch</h2><ol>'+''.join(f'<li><figure>{photo(i,"(max-width: 900px) 84vw, 34vw")}</figure><h3>{t}</h3><p>{d}</p></li>' for i,(t,d) in zip(['first-call','prototype','fitting-out','open-door'],steps))+'</ol></div></section>'
plain='<section class="split" data-tone="light"><h2 data-lines>From first call to&nbsp;launch</h2><ol class="numbered">'+''.join(f'<li><h3>{t}</h3><p>{d}</p></li>' for t,d in steps)+'</ol></section>'
promise='<section class="promise" data-tone="light"><div><h2 data-lines>What you can hold us&nbsp;to</h2><figure data-clip>'+photo('handover','(max-width: 900px) 92vw, 42vw',attrs='data-drift')+'</figure></div><ul>'+''.join(f'<li><h3>{h}</h3><p>{d}</p></li>' for h,d in [
 ('A written scope','You see what’s included, what it costs and what we need from you before any work starts.'),
 ('Running costs up front','Hosting, licences and maintenance are listed separately from the build.'),
 ('Changes priced first','If the scope moves, you approve the price of the change before we begin it.'),
 ('A build you can open','You get a private link and try the site yourself while there’s still time to change it.'),
 ('Your site, your keys','On WordPress projects you get administrator access, a plugin list and a guide to the editor.'),
 ('Someone after launch','We check that enquiries reach the right people, and can stay on for updates and fixes.')])+'</ul></section>'
covers={'wordpress-website-cost':'scale','wordpress-vs-custom':'tailor','website-redesign-checklist':'shopfront','handover':'handover','offline':'savanna','checkout':'coffee'}
def journal(items,tag='h3'):
 return '<ul class="posts">'+''.join(f'<li><a href="/insights/{p[0]}/"><figure>{photo(covers[p[0]],"(max-width: 900px) 92vw, 52vw")}</figure><{tag}>{p[1]}</{tag}><p>{p[3]}</p></a></li>' for p in items)+'</ul>'
def home(items):
 return '<div class="stage" aria-hidden="true"><picture><source media="(max-aspect-ratio: 1/1)" srcset="/art/stage-tall.webp"><img src="/art/stage.webp" width="1920" height="1200" alt="" fetchpriority="high"></picture><canvas></canvas></div>'+hero+story+approach+index('<h2 data-lines>What we do</h2>')+product+process+promise+voices(items)+f'<section class="reading" data-tone="mist"><h2 data-lines>Before you ask for a&nbsp;quote</h2>{journal(posts[:3])}</section>'
page('','Websites & custom software',home(approved),'dark')


# SafariOS case study
def shot(name,label,cls=''):return f'<button class="shot {cls}" aria-label="Enlarge {label}"><img loading="lazy" src="/media/sf-{name}.png" alt="{label}"></button>'
def shots(cap,*items):return f'<figure class="shots n{len(items)}"><div>{"".join(items)}</div><figcaption>{cap} Select a screen to enlarge it.</figcaption></figure>'
case=split('The handover','<p class="big">A guest’s pickup time changes just before the morning drive. Who tells the driver? Who checks that the room will be ready? At a lodge, one change can affect three departments before breakfast.</p><p>We’re building SafariOS to give those teams a shared record of the day. It brings guest requests, room readiness, activities, transfers and staff tasks into a workspace for each property.</p>')
case+=shots('Home and mobile navigation. Development screenshots with sample data.',shot('home','SafariOS home screen'),shot('mobile-menu','SafariOS mobile navigation','phone'))
case+=split('The morning briefing','<p>A guide needs a list of tasks for the day. A manager needs to see who is responsible. The same work appears in a desktop table and in cards on the phone, with the assignee and status kept together.</p>')
case+=shots('Tasks on desktop and phone.',shot('tasks','SafariOS task table'),shot('mobile-tasks','SafariOS tasks on a phone','phone'))
case+=split('Is the room ready?','<p>A room can be available for booking and still need a repair. The rooms board shows inventory and current status, while the maintenance queue keeps the issue and its owner visible.</p>')
case+=shots('Room status and the maintenance queue.',shot('rooms','SafariOS rooms board'),shot('maintenance','SafariOS maintenance queue'))
case+=split('Beyond the front desk','<p>Airport pickups and drives depend on the vehicles available. Fleet records bring mileage, maintenance and vehicle status into the lodge workspace.</p>')
case+=shots('Fleet records.',shot('fleet','SafariOS fleet overview'))
case+=split('Out of range','<p>A guide can log a sighting away from reception. Supported updates, including selected tasks, housekeeping and transfer actions, wait on the device until the connection returns. “Queued” means the change is still on that device. “Synced” means the server has acknowledged it.</p><p>Other edits still need a connection. We show that distinction because it matters when someone on the next shift is counting on an update.</p>')
case+=split('Inside the build','<p>The web app uses Next.js and TypeScript, a Python API and PostgreSQL. Background jobs handle longer tasks. The interface supports keyboard navigation, light and dark themes and reduced motion.</p>'+faq([
 ('How does the assistant work?','When enabled, the assistant can search permitted lodge documents and help group owners compare authorised metrics. It requires a separately configured inference service. Staff can inspect sources and review proposed actions.'),
 ('Is SafariOS available yet?','SafariOS is in development. These are screens from a development build and show sample records. Deployment checks and live integration testing are still under way. We welcome questions about specific lodge workflows.')])+'<p>'+btn('contact','Ask about SafariOS','?service=safarios')+'</p>')
page('work/safarios','SafariOS',f'<section class="cover" data-tone="dark">{photo("lodge",eager=True)}<div><h1 data-lines>SafariOS</h1><p>Lodge management software we’re building ourselves, for guest services, daily tasks, rooms and transfers. It’s in development, and these are its real screens with sample data.</p></div></section>'+case+further([('services/software','Custom web app development'),('insights/offline','How offline data works')])
 +'<dialog id="zoom" aria-label="Enlarged screen"><button class="close">Close</button><img alt=""></dialog>','dark')




# Services
general=faq([
 ('What will it cost?','We quote each project individually based on the layouts, content migration, integrations and support you need. You’ll get an estimate with recurring costs listed separately. If the scope changes, we price the change before starting it.'),
 ('When can we launch?','The biggest variables are usually content, approvals and integrations. We set a launch window after reviewing them with you and agree on dates for the first design, working build and final checks.'),
 ('Can you take over an existing website?','Yes. Start with the public URL. We’ll check how it works and explain what we can keep. If we need a closer look, we’ll arrange limited access separately. Please keep passwords out of email.'),
 ('What happens after launch?','We check that forms, emails and integrations work on the live site. If you’d like ongoing support, we can agree on a schedule for updates, monitoring and small improvements.')])
page('services','Services',opening('Services','WordPress and website development for US and UK businesses, from your first site to ongoing support.')+index('')+plain+split('Common questions',general))
for k,name,desc,ask,story_,items,follow,_ in services:
 q,answer,related=answers[k]
 h3,intro,*pairs=questions[k]
 body=f'<section class="cover" data-tone="dark">{photo(pictures[k],eager=True)}<div><h1 data-lines>{name}</h1><p>{desc}</p>{btn("contact","Discuss a project","?service="+k)}</div></section>'
 body+=f'<section class="tale" data-tone="light"><h2 data-lines>{ask}</h2><figure data-clip>{photo(second[k],"(max-width: 900px) 92vw, 36vw",attrs="data-drift")}</figure><p class="big">{story_}</p><p>{follow}</p></section>'
 body+=split('What’s included','<ul class="includes">'+''.join(f'<li>{x}</li>' for x in items.split('|'))+'</ul>')
 body+=split(h3,f'<p>{intro}</p>'+faq([(q,answer),(pairs[0],pairs[1]),(pairs[2],pairs[3])]))
 page('services/'+k,name,body+further(related),'dark')


# Studio
roles=[
 ('Project lead','Your first point of contact. The lead turns our conversations into a plan, keeps track of open questions and tells you when a decision will affect timing or cost.'),
 ('Design','We work on the words and the layout together. You’ll see a key page on a phone and a laptop early, while there’s still time to rethink the structure.'),
 ('Development','We build the pages, editor and integrations. We’ll show you work in progress and ask you to try ordinary tasks, like adding a new colleague or changing a price.'),
 ('Hosting and care','We check backups, domains and email delivery before the switch. After launch we can look after updates and help you decide what to improve next.')]
page('studio','Studio',opening('One team, from the first call to the updates after&nbsp;launch.','We’re a remote studio. We design, build and look after websites and web apps for businesses in the US and UK.')
 +f'<figure class="wide" data-clip>{photo("desk","92vw",attrs="data-drift")}</figure>'
 +split('Who does what on your project','<dl class="roles">'+''.join(f'<div><dt>{t}</dt><dd>{d}</dd></div>' for t,d in roles)+'</dl>')
 +voices(approved)+promise
 +split('A first conversation',photo('meeting','56vw')+'<p class="big">Bring a link to your site or show us the task that takes up too much of your day.</p><p>We’ll work out what to keep, what needs changing and whether we’re the right people to help.</p>'))


# Journal
for slug,title,image,dek,copy in posts:
 page('insights/'+slug,title,f'<article class="post">{opening(title,dek)}<figure class="wide" data-clip>{photo(covers[slug],"92vw",attrs="data-drift")}</figure>'+''.join(split(t,f'<p>{p}</p>') for t,p in copy)+'</article>'+further(guideLinks[slug]))
page('insights','Journal',opening('Journal','Practical notes on buying, launching and looking after a website.')+f'<section class="reading flush">{journal(posts,"h2")}</section>')


# Contact and feedback. Both forms prepare an email, nothing is sent to a server.
def form(review=False):
 fields='<label>Your name<input name="Name" required autocomplete="name" maxlength="90"></label><label>Email<input name="Email" type="email" required autocomplete="email"></label>'
 if review:fields+='''<label>Company or project<input name="Project"></label><label>Written feedback (optional)<textarea name="Feedback" rows="4" placeholder="What changed for you after the project?"></textarea></label><label class="check"><input type="checkbox" name="Publication" value="Please contact me for approval before publishing"> I’m open to sharing this publicly after I approve the final version.</label>'''
 else:fields+='''<label>What do you need?<select name="Service"><option>Help me decide</option>'''+''.join(f'<option>{s[1]}</option>' for s in services)+'''<option>SafariOS</option></select></label><label>Project details<textarea rows="5" required name="Details" maxlength="1200" placeholder="What would you like to change? Include a link, budget or deadline if you have one."></textarea></label>'''
 return f'''<form id="brief" novalidate>{fields}<button class="btn" data-magnet><span>Review email</span></button><p class="note">You’ll check the message here, then send it from your own email app.</p><p class="status" role="status"></p></form><div id="review" hidden><h2>Your email</h2><pre></pre><p>You’ll send this from your email app. {'Download your recording and attach it there.' if review else ''}</p><a class="btn"><span>Open email app</span></a><button id="edit">Edit</button><button id="copy">Copy text</button></div>'''
page('contact','Contact',f'''<section class="contact" data-tone="dark">{photo('meeting',eager=True)}<div><h1 data-lines>Start a project</h1><p>Send us your goals and a link to your current site if you have one. We’ll review the scope and prepare a tailored quote.</p><p>Prefer to write directly?<br><a class="link" href="mailto:{mail}">{mail}</a></p></div><div class="glass">{form()}</div></section>''','dark')
record='''<section class="split recording" id="feedback"><h2>Say it out loud</h2><div><p>What did you need help with? Was there a moment when something clicked? A minute is plenty.</p><canvas width="800" height="120" aria-hidden="true"></canvas><div class="recorder"><button id="record" class="btn"><span>Record voice note</span></button><time>0:00</time></div><p id="notice" role="status">Record up to two minutes, or choose an audio file.</p><label class="pick">Choose audio<input type="file" accept="audio/*"></label><div id="take" hidden><audio controls></audio><a download>Download note</a><button id="discard">Remove</button></div></div></section>'''
page('testimonials','Share feedback',opening('Worked with us? Tell us how it went.','Leave a voice note, a few written words, or both. We’ll ask for your approval before publishing anything.')+record+split('Write it down',f'<p>If you recorded a note, download it and attach it in your email app.</p>{form(True)}'))
page('privacy','Privacy',opening('Privacy')+split('Email',f'<p>Forms prepare an email on your device. We receive the details only when you send the message. We use them to reply and plan your project. To ask about access or deletion, email <a href="mailto:{mail}">{mail}</a>.</p>')+split('Voice notes','<p>The recorder needs microphone permission. Audio stays in this tab until you remove it or leave the page. Files you download stay on your device. Only recordings you choose to attach and send reach us.</p>')+split('Browsing','<p>The hosting provider may process technical request logs. We use no advertising pixels.</p>'))


# Old addresses
def redirect(path,target):
 folder=Path(path);folder.mkdir(parents=True,exist_ok=True)
 (folder/'index.html').write_text(f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Stack Web Studio</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=/{target}/"></head><body><a href="/{target}/">Continue to {target}</a></body></html>')
for old,new in [('impact','studio'),('about','studio'),('team','studio'),('latest','insights'),('insights/offline-first','insights/offline'),('insights/wordpress','services/wordpress'),('services/portfolio','services/web-design'),('services/ecommerce','services/web-design'),('projects','work/safarios'),('work','work/safarios')]:redirect(old,new)
for slug in ['ecommerce-storefront','corporate-website','portfolio-site','saas-web-app','listings-platform','landing-page-funnel']:redirect('projects/'+slug,'work/safarios')
publish_files()
(site/'404.html').write_text(shell('<title>Page not found | Stack Web Studio</title><meta name="robots" content="noindex">','404',opening('Page not found','The address may have changed. Try the services page, or start again from the homepage.',btn('services','See services')+link('','Go to the homepage'))))

# Layout preview with placeholder testimonials, for local use. It is only built with PREVIEW=1, never for the live site.
slots=json.loads((root/'preview'/'slots.json').read_text())
(site/'testimonials-preview').mkdir(exist_ok=True)
(site/'testimonials-preview'/'index.html').write_text(shell('<title>Testimonials preview | Stack Web Studio</title><meta name="robots" content="noindex,nofollow">','preview',opening('Testimonials preview','This page shows how client quotes and voice notes will look. Everything in it is a placeholder. It is not part of the live site.')+voices(slots)))
