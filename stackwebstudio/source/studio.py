"""Builds every page of the site. Run: python3 -B source/studio.py"""
from pathlib import Path
import os
from content import answers, guideLinks, posts, questions, services, steps
from search import metadata, publish_files

os.chdir(Path(__file__).resolve().parent.parent/'public')
mail='hello@stackwebstudio.com'
arrow='<svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 12h17M13 5l7 7-7 7"/></svg>'


# Shared parts
def a(path,label,cls='',query=''):
 href='/'+(path.strip('/')+'/' if path else '')+query
 return f'<a{f" class={chr(34)}{cls}{chr(34)}" if cls else ""} href="{href}">{label}</a>'

def btn(path,label,query='',cls='btn'):return a(path,label+arrow,cls,query)
def more(path,label):return a(path,label+arrow,'more')
def faq(items):return '<div class="faq">'+''.join(f'<details><summary>{q}</summary><p>{b}</p></details>' for q,b in items)+'</div>'
def split(title,content,cls=''):return f'<section class="split {cls}"><h2>{title}</h2><div>{content}</div></section>'
def opening(title,desc='',extra=''):return f'<section class="opening"><h1>{title}</h1>{f"<div><p>{desc}</p>{extra}</div>" if desc else ""}</section>'
def further(pairs):return '<section class="further"><h2>Read next</h2><ul>'+''.join(f'<li>{more(k,n)}</li>' for k,n in pairs)+'</ul></section>'
def picture(src,alt,w,h,cap='',lazy=True):
 return f'<figure class="bleed"><img src="{src}" alt="{alt}" width="{w}" height="{h}"{" loading=lazy" if lazy else ""}>{f"<figcaption>{cap}</figcaption>" if cap else ""}</figure>'

brand=a('','<img src="/mark.svg" alt="" width="37" height="20">Stack Web Studio','brand')
nav=[('work','Work'),('services','Services'),('studio','Studio'),('insights','Journal')]
def links(k,extra=()):
 here=k.split('/')[0]
 return ''.join(a(p,n).replace('<a ','<a aria-current="page" ' if p==here else '<a ') for p,n in [*nav,*extra])

def header(k):
 return f'''<a class="skip" href="#main">Skip to content</a><header class="site">{brand}<nav aria-label="Main">{links(k)}</nav>{a('contact','Start a project','btn small')}<button class="burger" aria-haspopup="dialog" aria-label="Open menu"><i></i><i></i><i></i></button></header>
<dialog id="nav" aria-label="Menu"><div>{brand}<button class="close">Close</button></div><nav>{links(k,[('contact','Contact')])}</nav><a class="mail" href="mailto:{mail}">{mail}</a></dialog>'''

def footer(k):
 ask='' if k in ('contact','testimonials') else f'<div class="ask"><h2>Tell us what’s slowing you down.</h2>{btn("contact","Start a project")}</div>'
 return f'''<footer class="site">{ask}<div class="base"><p>Stack Web Studio<br>Remote, working with businesses in the US and UK</p><nav aria-label="Footer">{links(k,[('contact','Contact')])}</nav><nav aria-label="More">{a('testimonials','Share feedback')}{a('privacy','Privacy')}</nav><a class="mail" href="mailto:{mail}">{mail}</a></div></footer>'''

def page(k,title,body,scripts=''):
 folder=Path(k);folder.mkdir(exist_ok=True,parents=True)
 (folder/'index.html').write_text(f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">{metadata(k,title,mail)}<meta name="theme-color" content="#ffffff"><link rel="icon" href="/mark.svg"><link rel="preload" as="font" href="/fonts/host-grotesk.woff2" type="font/woff2" crossorigin><link rel="stylesheet" href="/site.css"><script defer src="/site.js"></script>{scripts}</head><body>{header(k)}<main id="main">{body}</main>{footer(k)}</body></html>
''')


# Work. The concepts are working sites in public/concepts, and are always labelled as concepts.
concepts=[
 ('sotto','Sotto','Restaurant','The menu and tonight’s free tables come first, because that’s what people open a restaurant site for. Change the party size and the times that can’t seat you drop out.','Restaurant site with a large red Sotto wordmark on yellow beside a bowl of rigatoni'),
 ('brava','Brava','Architecture practice','Four houses, one screen. Move down the index and the picture changes with you, so nobody has to open a page to find out if it’s worth opening.','Architecture site with a large Brava wordmark, a coastal house and an index of four houses'),
 ('nori','Nori','Online store','Choose a glaze and a size, and the basket keeps every combination on its own line. That detail is where small shops lose orders.','Online store showing a speckled mug with glaze and size options'),
 ('fieldwork','Fieldwork','Garden design','A planting calendar does the selling. Pick a month and see what would be in flower.','Garden design site in dark green and lilac with a flowering calendar'),
 ('mara','Mara','Photographer’s portfolio','The page takes its colour from the photograph. Use the arrow keys or swipe to move through the series.','Photography portfolio with the words Red room beside a portrait on red')]
def concept(c):
 slug,name,kind,text,alt=c
 return f'''<article class="piece"><a href="/concepts/{slug}/" aria-label="Open the {name} concept"><img class="wide" src="/work/screens/{slug}-wide.webp" srcset="/work/screens/{slug}-wide-900.webp 900w, /work/screens/{slug}-wide.webp 1800w" sizes="(max-width: 760px) 100vw, 72vw" width="1800" height="1125" alt="{alt}" loading="lazy"><img class="tall" src="/work/screens/{slug}-tall.webp" width="780" height="1560" alt="" loading="lazy"></a><div class="about"><h3>{name}</h3><p class="kind">{kind}, studio concept</p><p>{text}</p>{more('concepts/'+slug,'Open the live concept')}</div></article>'''
safari=f'''<section class="product"><img class="back" src="/media/safari.webp" width="1902" height="827" alt="" loading="lazy"><div class="words"><h2>SafariOS</h2><p>Our own lodge management software, in development. It keeps rooms, tasks, guest requests and vehicles in one shared record, and holds selected updates on the device when the signal drops.</p>{btn('work/safarios','See inside SafariOS')}</div><img class="screen" src="/work/screens/safarios-tasks.webp" width="1440" height="1000" alt="SafariOS task list with priorities, due times and status" loading="lazy"></section>'''


# Home
# The percentages say how far each screen is dropped behind the bars, for wide and tall windows.
reel=[('mara','Mara, concept',24,50),('sotto','Sotto, concept',23,46),('nori','Nori, concept',26,44),('brava','Brava, concept',7,24),('fieldwork','Fieldwork, concept',50,46)]
slides=''.join(f'<picture{" class=on" if not i else ""} style="--wide:{y}%;--tall:{ty}%" data-name="{n}" data-href="/concepts/{s}/"><source media="(max-aspect-ratio: 1/1)" srcset="/work/screens/{s}-tall.webp"><img src="/work/screens/{s}-wide.webp" alt="" width="1800" height="1125"{" fetchpriority=high" if not i else " loading=lazy"}></picture>' for i,(s,n,y,ty) in enumerate(reel))
hero=f'''<section class="hero"><div class="stage"><div class="copy"><h1>Websites that do&nbsp;the&nbsp;work.</h1><div><p>We design and build WordPress sites, online stores and custom web apps for businesses in the US and UK.</p>{btn('contact','Start a project')}</div></div><div class="reel" aria-hidden="true">{slides}</div><div class="label"><a href="/concepts/mara/">Mara, concept</a><button type="button" aria-pressed="false">Pause</button></div></div></section>'''
beliefs='''<section class="belief"><p class="say">A better website should mean less work for your team.</p><dl>'''+''.join(f'<div><dt>{h}</dt><dd>{d}</dd></div>' for h,d in [
 ('We start with your inbox.','What do customers keep asking before they book? We use those questions to decide where to put prices, availability and the details people usually have to call for.'),
 ('We follow the enquiry.','Once someone hits send, where do their details go? We connect your forms to the tools your team already uses, so nobody has to copy the same information twice.'),
 ('We’ll tell you what to skip.','If a WordPress plugin can do the job, we’ll show you how. When custom software makes more sense, we’ll explain what it saves you and what it costs to maintain.')])+'</dl></section>'
rows='<ul class="rows">'+''.join(f'<li><a href="/services/{s[0]}/"><h3>{s[1]}</h3><p>{s[2]}</p>{arrow}</a></li>' for s in services)+'</ul>'
process='<section class="steps"><h2>From first call to launch</h2><ol>'+''.join(f'<li><h3>{t}</h3><p>{d}</p></li>' for t,d in steps)+'</ol></section>'
promise='''<section class="promise"><h2>What you can hold us to</h2><ul>'''+''.join(f'<li><h3>{h}</h3><p>{d}</p></li>' for h,d in [
 ('A written scope','You see what’s included, what it costs and what we need from you before any work starts.'),
 ('No hidden running costs','Hosting, licences and maintenance are listed separately from the build.'),
 ('Changes priced first','If the scope moves, you approve the price of the change before we begin it.'),
 ('A build you can open','You get a private link and try the site yourself while there’s still time to change it.'),
 ('Your site, your keys','On WordPress projects you get administrator access, a plugin list and a guide to the editor.'),
 ('Someone after launch','We check that enquiries reach the right people, and can stay on for updates and fixes.')])+'</ul></section>'
def journal(items,tag='h3'):
 return '<ul class="posts">'+''.join(f'<li><a href="/insights/{p[0]}/"><{tag}>{p[1]}</{tag}><p>{p[3]}</p>{arrow}</a></li>' for p in items)+'</ul>'
page('','Websites & custom software',hero+beliefs
 +safari
 +f'<section class="work" id="concepts"><div class="lead"><h2>Try our work</h2><p>We built these concept sites to show how we think. They’re studio projects, not client commissions, and every one of them is live.</p></div>{"".join(concept(c) for c in concepts[:3])}<p class="all">{btn("work","See all work")}</p></section>'
 +f'<section class="services"><h2>What we do</h2>{rows}</section>'
 +process+promise
 +f'<section class="reading"><h2>Before you ask for a quote</h2>{journal(posts[:3])}</section>')

# Work index and the SafariOS case study
page('work','Work',opening('Work','One product we’re building for ourselves, and five concept sites you can open and use.')+safari
 +f'<section class="work" id="concepts"><div class="lead"><h2>Concepts</h2><p>Self-initiated designs for businesses we made up. Each one starts from the thing a visitor came to do.</p></div>{"".join(concept(c) for c in concepts)}</section>')
def shot(name,label,cls=''):return f'<button class="shot {cls}" aria-label="Enlarge {label}"><img loading="lazy" src="/media/sf-{name}.png" alt="{label}"></button>'
def shots(cap,*items):return f'<figure class="shots n{len(items)}"><div>{"".join(items)}</div><figcaption>{cap} Select a screen to enlarge it.</figcaption></figure>'
case='''<section class="cover"><img src="/media/safari.webp" width="1902" height="827" alt="" fetchpriority="high"><div><h1>SafariOS</h1><p>Lodge management software we’re developing for guest services, daily tasks, rooms and transfers.</p></div></section>'''
case+=split('The handover','<p class="big">A guest’s pickup time changes just before the morning drive. Who tells the driver? Who checks that the room will be ready? At a lodge, one change can affect three departments before breakfast.</p><p>We’re building SafariOS to give those teams a shared record of the day. It brings guest requests, room readiness, activities, transfers and staff tasks into a workspace for each property.</p>')
case+=shots('Home and mobile navigation. Development screenshots with sample data.',shot('home','SafariOS home screen'),shot('mobile-menu','SafariOS mobile navigation','phone'))
case+=split('The morning briefing','<p>A guide needs a list of tasks for the day. A manager needs to see who is responsible. The same work appears in a desktop table and in cards on the phone, with the assignee and status kept together.</p>')
case+=shots('Tasks on desktop and phone.',shot('tasks','SafariOS task table'),shot('mobile-tasks','SafariOS tasks on a phone','phone'))
case+=split('Is the room ready?','<p>A room can be available for booking and still need a repair. The rooms board shows inventory and current status, while the maintenance queue keeps the issue and its owner visible.</p>')
case+=shots('Room status and the maintenance queue.',shot('rooms','SafariOS rooms board'),shot('maintenance','SafariOS maintenance queue'))
case+=split('Beyond the front desk','<p>Airport pickups and drives depend on the vehicles available. Fleet records bring mileage, maintenance and vehicle status into the lodge workspace.</p>')
case+=shots('Fleet records.',shot('fleet','SafariOS fleet overview'))
case+=picture('/media/lodge.webp','Illustration of a lodge office with a radio, tablet and paper logbook',1672,941)
case+=split('Out of range','<p>A guide can log a sighting away from reception. Supported updates, including selected tasks, housekeeping and transfer actions, wait on the device until the connection returns. “Queued” means the change is still on that device. “Synced” means the server has acknowledged it.</p><p>Other edits still need a connection. We show that distinction because it matters when someone on the next shift is counting on an update.</p>')
case+=split('Inside the build','<p>The web app uses Next.js and TypeScript, a Python API and PostgreSQL. Background jobs handle longer tasks. The interface supports keyboard navigation, light and dark themes and reduced motion.</p>'+faq([
 ('How does the assistant work?','When enabled, the assistant can search permitted lodge documents and help group owners compare authorised metrics. It requires a separately configured inference service. Staff can inspect sources and review proposed actions.'),
 ('Is SafariOS available yet?','SafariOS is in development. These are screens from a development build and show sample records. Deployment checks and live integration testing are still under way. We welcome questions about specific lodge workflows.')])+btn('contact','Ask about SafariOS','?service=safarios'))
page('work/safarios','SafariOS',case+further([('services/software','Custom web app development'),('insights/offline','How offline data works')])
 +'<dialog id="zoom" aria-label="Enlarged screen"><button class="close">Close</button><img alt=""></dialog>')


# Services
general=faq([
 ('What will it cost?','We quote each project individually based on the layouts, content migration, integrations and support you need. You’ll get an estimate with recurring costs listed separately. If the scope changes, we price the change before starting it.'),
 ('When can we launch?','The biggest variables are usually content, approvals and integrations. We set a launch window after reviewing them with you and agree on dates for the first design, working build and final checks.'),
 ('Can you take over an existing website?','Yes. Start with the public URL. We’ll check how it works and explain what we can keep. If we need a closer look, we’ll arrange limited access separately. Please keep passwords out of email.'),
 ('What happens after launch?','We check that forms, emails and integrations work on the live site. If you’d like ongoing support, we can agree on a schedule for updates, monitoring and small improvements.')])
page('services','Services',opening('Services','WordPress and website development for US and UK businesses, from your first site to ongoing support.')
 +f'<section class="services flush">{rows}</section>'+process+split('Common questions',general))
visual={
 'wordpress':('/work/screens/fieldwork-wide.webp',1800,1125,'Garden design website with a flowering calendar','Fieldwork, a studio concept'),
 'web-design':('/work/screens/sotto-wide.webp',1800,1125,'Restaurant website with a large red wordmark','Sotto, a studio concept'),
 'software':('/work/screens/safarios-tasks.webp',1440,1000,'SafariOS task list','SafariOS, our own product, shown with sample data'),
 'hosting':('/media/hosting.webp',1672,941,'Blue network cables in a server rack',''),
 'support':('/media/proofs.webp',1672,941,'Marking up printed page proofs at a desk','')}
for k,name,desc,ask,story,items,follow,_ in services:
 src,w,h,alt,cap=visual[k]
 q,answer,related=answers[k]
 h3,intro,*pairs=questions[k]
 body=opening(name,desc,btn('contact','Discuss a project','?service='+k))+picture(src,alt,w,h,cap,False)
 body+=split('What’s included','<ul class="includes">'+''.join(f'<li>{x}</li>' for x in items.split('|'))+'</ul>')
 body+=split(ask,f'<p class="big">{story}</p><p>{follow}</p>')
 body+=split(h3,f'<p>{intro}</p>'+faq([(q,answer),(pairs[0],pairs[1]),(pairs[2],pairs[3])]))
 page('services/'+k,name,body+further(related))


# Studio
roles=[
 ('Project lead','Your first point of contact. The lead turns our conversations into a plan, keeps track of open questions and tells you when a decision will affect timing or cost.'),
 ('Design','We work on the words and the layout together. You’ll see a key page on a phone and a laptop early, while there’s still time to rethink the structure.'),
 ('Development','We build the pages, editor and integrations. We’ll show you work in progress and ask you to try ordinary tasks, like adding a new colleague or changing a price.'),
 ('Hosting and care','We check backups, domains and email delivery before the switch. After launch we can look after updates and help you decide what to improve next.')]
page('studio','Studio',opening('A remote studio for US and UK businesses','We design, build and look after websites and web apps. One team stays with your project from the first call to the updates after launch.')
 +picture('/media/proofs.webp','Marking up printed page proofs at a desk',1672,941,'',False)
 +split('Who does what on your project','<dl class="roles">'+''.join(f'<div><dt>{t}</dt><dd>{d}</dd></div>' for t,d in roles)+'</dl>')
 +promise
 +split('A first conversation','<p class="big">Bring a link to your site or show us the task that takes up too much of your day.</p><p>We’ll work out what to keep, what needs changing and whether we’re the right people to help.</p>'))


# Journal
for slug,title,image,dek,copy in posts:
 page('insights/'+slug,title,f'<article class="post">{opening(title,dek)}'+''.join(f'<section><h2>{t}</h2><p>{p}</p></section>' for t,p in copy)+'</article>'+further(guideLinks[slug]))
page('insights','Journal',opening('Journal','Practical notes on buying, launching and looking after a website.')+f'<section class="reading flush">{journal(posts,"h2")}</section>')


# Contact and feedback. Both forms prepare an email, nothing is sent to a server.
forms='<script defer src="/forms.js"></script>'
def form(review=False):
 fields='<label>Your name<input name="Name" required autocomplete="name" maxlength="90"></label><label>Email<input name="Email" type="email" required autocomplete="email"></label>'
 if review:fields+='''<label>Company or project<input name="Project"></label><label>Written feedback (optional)<textarea name="Feedback" rows="4" placeholder="What changed for you after the project?"></textarea></label><label class="check"><input type="checkbox" name="Publication" value="Please contact me for approval before publishing"> I’m open to sharing this publicly after I approve the final version.</label>'''
 else:fields+='''<label>What do you need?<select name="Service"><option>Help me decide</option>'''+''.join(f'<option>{s[1]}</option>' for s in services)+'''<option>SafariOS</option></select></label><label>Project details<textarea rows="5" required name="Details" maxlength="1200" placeholder="What would you like to change? Include a link, budget or deadline if you have one."></textarea></label>'''
 return f'''<form id="brief">{fields}<button class="btn">Review email{arrow}</button><p class="note">You’ll check the message here, then send it from your own email app.</p><p class="status" role="status"></p></form><div id="review" hidden><h2>Your email</h2><pre></pre><p>You’ll send this from your email app. {'Download your recording and attach it there.' if review else ''}</p><a class="btn">Open email app{arrow}</a><button id="edit">Edit</button><button id="copy">Copy text</button></div>'''
page('contact','Contact',f'''<section class="contact"><div><h1>Start a project</h1><p>Send us your goals and a link to your current site if you have one. We’ll review the scope and prepare a tailored quote.</p><p>Prefer to write directly?<br><a class="mail" href="mailto:{mail}">{mail}</a></p></div><div>{form()}</div></section>''',forms)
record='''<section class="split voice" id="feedback"><h2>Say it out loud</h2><div><p>What did you need help with? Was there a moment when something clicked? A minute is plenty.</p><canvas width="800" height="120" aria-hidden="true"></canvas><div class="recorder"><button id="record" class="btn">Record voice note</button><time>0:00</time></div><p id="notice" role="status">Record up to two minutes, or choose an audio file.</p><label class="pick">Choose audio<input type="file" accept="audio/*"></label><div id="take" hidden><audio controls></audio><a download>Download note</a><button id="discard">Remove</button></div></div></section>'''
page('testimonials','Share feedback',opening('Worked with us? Tell us how it went.','Leave a voice note, a few written words, or both. We’ll ask for your approval before publishing anything.')+record+split('Write it down',f'<p>If you recorded a note, download it and attach it in your email app.</p>{form(True)}'),forms)
page('privacy','Privacy',opening('Privacy')+split('Email',f'<p>Forms prepare an email on your device. We receive the details only when you send the message. We use them to reply and plan your project. To ask about access or deletion, email <a href="mailto:{mail}">{mail}</a>.</p>')+split('Voice notes','<p>The recorder needs microphone permission. Audio stays in this tab until you remove it or leave the page. Files you download stay on your device. Only recordings you choose to attach and send reach us.</p>')+split('Browsing','<p>The hosting provider may process technical request logs. We use no advertising pixels.</p>'))


# Old addresses
def redirect(path,target):
 folder=Path(path);folder.mkdir(parents=True,exist_ok=True)
 (folder/'index.html').write_text(f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Stack Web Studio</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=/{target}/"></head><body><a href="/{target}/">Continue to {target}</a></body></html>')
for old,new in [('impact','studio'),('about','studio'),('team','studio'),('latest','insights'),('insights/offline-first','insights/offline'),('insights/wordpress','services/wordpress'),('services/portfolio','services/web-design'),('services/ecommerce','services/web-design'),('projects','work')]:redirect(old,new)
for slug in ['ecommerce-storefront','corporate-website','portfolio-site','saas-web-app','listings-platform','landing-page-funnel']:redirect('projects/'+slug,'work')
publish_files()
Path('404.html').write_text(f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Page not found | Stack Web Studio</title><meta name="robots" content="noindex"><link rel="icon" href="/mark.svg"><link rel="stylesheet" href="/site.css"><script defer src="/site.js"></script></head><body>{header('')}<main id="main">{opening('Page not found','The address may have changed. Try the services page, or start again from the homepage.',btn('services','See services')+more('','Go to the homepage'))}</main>{footer('')}</body></html>''')
Path('index.html').replace('../index.html')
