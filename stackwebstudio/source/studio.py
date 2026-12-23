"""Builds every page of the site. Run: python3 -B source/studio.py"""
from html import escape
from pathlib import Path
import json
import os
from content import answers, guideLinks, posts, questions, services, steps
from search import metadata, publish_files

root=Path(__file__).resolve().parent
os.chdir(root.parent/'public')
mail='hello@stackwebstudio.com'


# Shared parts
def a(path,label,cls='',query=''):
 href='/'+(path.strip('/')+'/' if path else '')+query
 return f'<a{f" class={chr(34)}{cls}{chr(34)}" if cls else ""} href="{href}">{label}</a>'
def btn(path,label,query=''):return a(path,label,'btn',query)
def faq(items):return '<div class="faq">'+''.join(f'<details><summary>{q}</summary><p>{b}</p></details>' for q,b in items)+'</div>'
def split(title,content,cls=''):return f'<section class="split {cls}"><h2>{title}</h2><div>{content}</div></section>'
def opening(title,desc='',extra=''):return f'<section class="opening"><h1>{title}</h1>{f"<div><p>{desc}</p>{extra}</div>" if desc else ""}</section>'
def further(pairs):return '<section class="split further"><h2>Read next</h2><ul>'+''.join(f'<li>{a(k,n)}</li>' for k,n in pairs)+'</ul></section>'

# Artwork. Every scene is an original render of the three bars in the logo, in a wide and a tall crop.
def art(name,eager=False):
 return f'''<picture class="art"><source media="(max-aspect-ratio: 1/1)" srcset="/art/{name}-tall.webp" width="900" height="1600"><img src="/art/{name}.webp" srcset="/art/{name}-960.webp 960w, /art/{name}.webp 1920w" sizes="100vw" width="1920" height="1080" alt=""{" fetchpriority=high" if eager else " loading=lazy"}></picture>'''
# Service page -> scene and whether the words on it are light or dark
scenes={'wordpress':('blocks','dark'),'web-design':('pages','dark'),'software':('flow','light'),'hosting':('rack','light'),'support':('care','dark')}

brand=a('','<svg viewBox="0 0 37 20" width="37" height="20" aria-hidden="true"><path fill="currentColor" d="M10 0h27v5H10zM5 7.5h27v5H5zM0 15h27v5H0z"/></svg>Stack Web Studio','brand')
nav=[('services','Services'),('work/safarios','SafariOS'),('studio','Studio'),('insights','Journal')]
def links(k,extra=()):
 return ''.join(a(p,n).replace('<a ','<a aria-current="page" ' if k==p or k.startswith(p+'/') else '<a ') for p,n in [*nav,*extra])

def header(k):
 return f'''<a class="skip" href="#main">Skip to content</a><header class="site">{brand}<nav aria-label="Main">{links(k)}</nav>{btn('contact','Start a project')}<button class="menu" aria-haspopup="dialog">Menu</button></header>
<dialog id="nav" aria-label="Menu"><div>{brand}<button class="close">Close</button></div><nav>{links(k,[('contact','Contact')])}</nav><a class="mail" href="mailto:{mail}">{mail}</a></dialog>'''

def footer(k):
 ask='' if k in ('contact','testimonials') else f'<div class="ask"><h2>Tell us what’s slowing you&nbsp;down.</h2><p>Send a link to your site or describe the task that takes up too much of your day. We’ll reply with questions, then a written scope.</p>{btn("contact","Start a project")}</div>'
 return f'''<footer class="site{"" if ask else " short"}">{art("hero") if ask else ""}{ask}<div class="base"><p>Stack Web Studio<br>A remote studio for businesses in the US and UK</p><nav aria-label="Footer">{links(k,[('contact','Contact')])}</nav><nav aria-label="More">{a('testimonials','Share feedback')}{a('privacy','Privacy')}</nav><a class="mail" href="mailto:{mail}">{mail}</a></div></footer>'''

def shell(head,k,body,scripts='',top='dark'):
 return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">{head}<link rel="icon" href="/mark.svg"><link rel="preload" as="font" href="/fonts/mona-sans.woff2" type="font/woff2" crossorigin><link rel="stylesheet" href="/site.css"><script defer src="/site.js"></script>{scripts}</head><body data-top="{top}">{header(k)}<main id="main">{body}</main>{footer(k)}</body></html>
'''
def page(k,title,body,scripts='',top='dark'):
 folder=Path(k);folder.mkdir(exist_ok=True,parents=True)
 (folder/'index.html').write_text(shell(metadata(k,title,mail),k,body,scripts,top))


# Testimonials. Real ones live in source/testimonials.json and appear on the site once approved is true.
# While that list has nothing approved, the section is left out of every public page.
def player(t):
 return f'''<div class="voice" data-src="{escape(t['audio'])}"><button type="button" aria-label="Play voice note from {escape(t['name'])}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="play" d="M7 4l13 8-13 8z"/><path class="pause" d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg></button><div class="wave"><canvas aria-hidden="true"></canvas><input type="range" min="0" max="100" value="0" step="1" aria-label="Position in voice note from {escape(t['name'])}"></div><time>0:00</time></div>'''
def testimonial(t):
 slot='<p class="slot">Placeholder, not a real review</p>' if t.get('placeholder') else ''
 return f'''<li><figure>{slot}<blockquote><p>{escape(t['quote'])}</p></blockquote>{player(t) if t.get('audio') else ''}<figcaption><b>{escape(t['name'])}</b>{escape(t['role'])}</figcaption></figure></li>'''
def voices(items):
 if not items:return ''
 return f'<section class="clients" id="clients"><h2>In our clients’ words</h2><ul>{"".join(map(testimonial,items))}</ul></section>'
entries=json.loads((root/'testimonials.json').read_text())
approved=[t for t in entries if t.get('approved') is True and not t.get('placeholder')]


# Home
hero=f'''<section class="hero">{art('hero',True)}<video muted loop playsinline preload="none" aria-hidden="true" tabindex="-1" data-wide="/art/hero.mp4" data-tall="/art/hero-tall.mp4"></video><div class="words"><h1>Websites your business can run&nbsp;on.</h1><div><p>We design, build and look after WordPress sites, online stores and custom web apps for companies in the US and&nbsp;UK.</p>{btn('contact','Start a project')}</div></div><button type="button" class="motion" hidden>Pause motion</button></section>'''
beliefs='''<section class="belief"><h2>A better website should mean less work for your&nbsp;team.</h2><dl>'''+''.join(f'<div><dt>{h}</dt><dd>{d}</dd></div>' for h,d in [
 ('We start with your inbox','What do customers keep asking before they book? We use those questions to decide where to put prices, availability and the details people usually have to call for.'),
 ('We follow the enquiry','Once someone hits send, where do their details go? We connect your forms to the tools your team already uses, so nobody has to copy the same information twice.'),
 ('We’ll tell you what to skip','If a WordPress plugin can do the job, we’ll show you how. When custom software makes more sense, we’ll explain what it saves you and what it costs to maintain.')])+'</dl></section>'
def stack(heading=''):
 cards=''
 for i,(k,name,desc,_,_,items,_,_) in enumerate(services):
  scene,tone=scenes[k]
  cards+=f'<li class="{tone} {scene}" style="--i:{i}">{art(scene)}<h3>{a("services/"+k,name)}</h3><div><p>{desc}</p><ul>{"".join(f"<li>{x}</li>" for x in items.split("|"))}</ul>{a("services/"+k,"See what’s included","btn")}</div></li>'
 return f'<section class="stack">{heading}<ul>{cards}</ul></section>'
process='<section class="steps"><h2>From first call to launch</h2><ol>'+''.join(f'<li style="--i:{i}"><h3>{t}</h3><p>{d}</p></li>' for i,(t,d) in enumerate(steps))+'</ol></section>'
promise='<section class="promise"><h2>What you can hold us&nbsp;to</h2><ul>'+''.join(f'<li><h3>{h}</h3><p>{d}</p></li>' for h,d in [
 ('A written scope','You see what’s included, what it costs and what we need from you before any work starts.'),
 ('Running costs up front','Hosting, licences and maintenance are listed separately from the build.'),
 ('Changes priced first','If the scope moves, you approve the price of the change before we begin it.'),
 ('A build you can open','You get a private link and try the site yourself while there’s still time to change it.'),
 ('Your site, your keys','On WordPress projects you get administrator access, a plugin list and a guide to the editor.'),
 ('Someone after launch','We check that enquiries reach the right people, and can stay on for updates and fixes.')])+'</ul></section>'
product=f'''<section class="product"><div><h2>We build software for ourselves,&nbsp;too.</h2><p>SafariOS is our lodge management software, now in development. It keeps rooms, tasks, guest requests and vehicles in one shared record, and holds selected updates on the device when the signal drops.</p>{btn('work/safarios','See inside SafariOS')}</div><div class="screens"><img src="/media/sf-tasks.png" width="1440" height="1000" alt="SafariOS task list with priorities, due times and status" loading="lazy"><img src="/media/sf-mobile-tasks.png" width="780" height="1688" alt="The same SafariOS tasks on a phone" loading="lazy"></div></section>'''
def journal(items,tag='h3'):
 return '<ul class="posts">'+''.join(f'<li><a href="/insights/{p[0]}/"><{tag}>{p[1]}</{tag}><p>{p[3]}</p></a></li>' for p in items)+'</ul>'
def home(items):
 return hero+beliefs+stack('<h2>What we do</h2>')+product+process+voices(items)+promise+f'<section class="reading"><h2>Before you ask for a&nbsp;quote</h2>{journal(posts[:3])}</section>'
page('','Websites & custom software',home(approved),top='light')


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
 ('Is SafariOS available yet?','SafariOS is in development. These are screens from a development build and show sample records. Deployment checks and live integration testing are still under way. We welcome questions about specific lodge workflows.')])+btn('contact','Ask about SafariOS','?service=safarios'))
page('work/safarios','SafariOS',opening('SafariOS','Lodge management software we’re building ourselves, for guest services, daily tasks, rooms and transfers. It’s in development, and these are its real screens with sample data.')+case+further([('services/software','Custom web app development'),('insights/offline','How offline data works')])
 +'<dialog id="zoom" aria-label="Enlarged screen"><button class="close">Close</button><img alt=""></dialog>')



# Services
general=faq([
 ('What will it cost?','We quote each project individually based on the layouts, content migration, integrations and support you need. You’ll get an estimate with recurring costs listed separately. If the scope changes, we price the change before starting it.'),
 ('When can we launch?','The biggest variables are usually content, approvals and integrations. We set a launch window after reviewing them with you and agree on dates for the first design, working build and final checks.'),
 ('Can you take over an existing website?','Yes. Start with the public URL. We’ll check how it works and explain what we can keep. If we need a closer look, we’ll arrange limited access separately. Please keep passwords out of email.'),
 ('What happens after launch?','We check that forms, emails and integrations work on the live site. If you’d like ongoing support, we can agree on a schedule for updates, monitoring and small improvements.')])
page('services','Services',opening('Services','WordPress and website development for US and UK businesses, from your first site to ongoing support.')+stack()+process+split('Common questions',general))
for k,name,desc,ask,story,items,follow,_ in services:
 scene,tone=scenes[k]
 q,answer,related=answers[k]
 h3,intro,*pairs=questions[k]
 body=f'<section class="cover {tone} {scene}">{art(scene,True)}<div><h1>{name}</h1><p>{desc}</p>{btn("contact","Discuss a project","?service="+k)}</div></section>'
 body+=split('What’s included','<ul class="includes">'+''.join(f'<li>{x}</li>' for x in items.split('|'))+'</ul>')
 body+=split(ask,f'<p class="big">{story}</p><p>{follow}</p>')
 body+=split(h3,f'<p>{intro}</p>'+faq([(q,answer),(pairs[0],pairs[1]),(pairs[2],pairs[3])]))
 page('services/'+k,name,body+further(related),top=tone)


# Studio
roles=[
 ('Project lead','Your first point of contact. The lead turns our conversations into a plan, keeps track of open questions and tells you when a decision will affect timing or cost.'),
 ('Design','We work on the words and the layout together. You’ll see a key page on a phone and a laptop early, while there’s still time to rethink the structure.'),
 ('Development','We build the pages, editor and integrations. We’ll show you work in progress and ask you to try ordinary tasks, like adding a new colleague or changing a price.'),
 ('Hosting and care','We check backups, domains and email delivery before the switch. After launch we can look after updates and help you decide what to improve next.')]
page('studio','Studio',opening('One team, from the first call to the updates after launch.','We’re a remote studio. We design, build and look after websites and web apps for businesses in the US and UK.')
 +split('Who does what on your project','<dl class="roles">'+''.join(f'<div><dt>{t}</dt><dd>{d}</dd></div>' for t,d in roles)+'</dl>')
 +voices(approved)+promise
 +split('A first conversation','<p class="big">Bring a link to your site or show us the task that takes up too much of your day.</p><p>We’ll work out what to keep, what needs changing and whether we’re the right people to help.</p>'))


# Journal
for slug,title,image,dek,copy in posts:
 page('insights/'+slug,title,f'<article class="post">{opening(title,dek)}'+''.join(split(t,f'<p>{p}</p>') for t,p in copy)+'</article>'+further(guideLinks[slug]))
page('insights','Journal',opening('Journal','Practical notes on buying, launching and looking after a website.')+f'<section class="reading flush">{journal(posts,"h2")}</section>')


# Contact and feedback. Both forms prepare an email, nothing is sent to a server.
forms='<script defer src="/forms.js"></script>'
def form(review=False):
 fields='<label>Your name<input name="Name" required autocomplete="name" maxlength="90"></label><label>Email<input name="Email" type="email" required autocomplete="email"></label>'
 if review:fields+='''<label>Company or project<input name="Project"></label><label>Written feedback (optional)<textarea name="Feedback" rows="4" placeholder="What changed for you after the project?"></textarea></label><label class="check"><input type="checkbox" name="Publication" value="Please contact me for approval before publishing"> I’m open to sharing this publicly after I approve the final version.</label>'''
 else:fields+='''<label>What do you need?<select name="Service"><option>Help me decide</option>'''+''.join(f'<option>{s[1]}</option>' for s in services)+'''<option>SafariOS</option></select></label><label>Project details<textarea rows="5" required name="Details" maxlength="1200" placeholder="What would you like to change? Include a link, budget or deadline if you have one."></textarea></label>'''
 return f'''<form id="brief">{fields}<button class="btn">Review email</button><p class="note">You’ll check the message here, then send it from your own email app.</p><p class="status" role="status"></p></form><div id="review" hidden><h2>Your email</h2><pre></pre><p>You’ll send this from your email app. {'Download your recording and attach it there.' if review else ''}</p><a class="btn">Open email app</a><button id="edit">Edit</button><button id="copy">Copy text</button></div>'''
page('contact','Contact',f'''<section class="contact"><div class="side">{art('hero',True)}<div><h1>Start a project</h1><p>Send us your goals and a link to your current site if you have one. We’ll review the scope and prepare a tailored quote.</p><p>Prefer to write directly?<br><a class="mail" href="mailto:{mail}">{mail}</a></p></div></div><div class="ask">{form()}</div></section>''',forms,'half')
record='''<section class="split recording" id="feedback"><h2>Say it out loud</h2><div><p>What did you need help with? Was there a moment when something clicked? A minute is plenty.</p><canvas width="800" height="120" aria-hidden="true"></canvas><div class="recorder"><button id="record" class="btn">Record voice note</button><time>0:00</time></div><p id="notice" role="status">Record up to two minutes, or choose an audio file.</p><label class="pick">Choose audio<input type="file" accept="audio/*"></label><div id="take" hidden><audio controls></audio><a download>Download note</a><button id="discard">Remove</button></div></div></section>'''
page('testimonials','Share feedback',opening('Worked with us? Tell us how it went.','Leave a voice note, a few written words, or both. We’ll ask for your approval before publishing anything.')+record+split('Write it down',f'<p>If you recorded a note, download it and attach it in your email app.</p>{form(True)}'),forms)
page('privacy','Privacy',opening('Privacy')+split('Email',f'<p>Forms prepare an email on your device. We receive the details only when you send the message. We use them to reply and plan your project. To ask about access or deletion, email <a href="mailto:{mail}">{mail}</a>.</p>')+split('Voice notes','<p>The recorder needs microphone permission. Audio stays in this tab until you remove it or leave the page. Files you download stay on your device. Only recordings you choose to attach and send reach us.</p>')+split('Browsing','<p>The hosting provider may process technical request logs. We use no advertising pixels.</p>'))


# Old addresses
def redirect(path,target):
 folder=Path(path);folder.mkdir(parents=True,exist_ok=True)
 (folder/'index.html').write_text(f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Stack Web Studio</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=/{target}/"></head><body><a href="/{target}/">Continue to {target}</a></body></html>')
for old,new in [('impact','studio'),('about','studio'),('team','studio'),('latest','insights'),('insights/offline-first','insights/offline'),('insights/wordpress','services/wordpress'),('services/portfolio','services/web-design'),('services/ecommerce','services/web-design'),('projects','work/safarios'),('work','work/safarios')]:redirect(old,new)
for slug in ['ecommerce-storefront','corporate-website','portfolio-site','saas-web-app','listings-platform','landing-page-funnel']:redirect('projects/'+slug,'work/safarios')
publish_files()
Path('404.html').write_text(shell('<title>Page not found | Stack Web Studio</title><meta name="robots" content="noindex">','404',opening('Page not found','The address may have changed. Try the services page, or start again from the homepage.',btn('services','See services')+' '+a('','Go to the homepage'))))

# Layout preview with placeholder testimonials. It sits outside public/, so the live site never includes it.
# vite.config.js serves it at /testimonials-preview/ in development and on Vercel preview deployments only.
slots=json.loads((root/'preview'/'slots.json').read_text())
(root/'preview'/'index.html').write_text(shell('<title>Testimonials preview | Stack Web Studio</title><meta name="robots" content="noindex,nofollow">','preview',opening('Testimonials preview','This page shows how client quotes and voice notes will look. Everything in it is a placeholder. It is not part of the live site.')+voices(slots)+promise))
Path('index.html').replace('../index.html')
