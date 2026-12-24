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

# Photographs in public/photos/, each showing what its section talks about. Each comes in two widths.
shapes={'tall':(1024,1280,640),'land':(1536,1024,768),'wide':(1920,1080,960)}
kinds={n:k for k,names in {
 'tall':'inbox brief prototype testing launch update menu spreadsheet alert form-error',
 'land':'enquiry scope quote compare sitemap launch-check no-signal shop-order'}.items() for n in names.split()}
def photo(name,sizes='100vw',eager=False,attrs=''):
 w,h,small=shapes[kinds.get(name,'wide')]
 return f'''<img{" "+attrs if attrs else ""} src="/photos/{name}.webp" srcset="/photos/{name}-{small}.webp {small}w, /photos/{name}.webp {w}w" sizes="{sizes}" width="{w}" height="{h}" alt=""{" fetchpriority=high" if eager else " loading=lazy"}>'''

# Films in public/films/, made from the pictures of the same name. The picture shows first and stays for reduced motion, data saver and slow connections.
def film(name,tall=False,cls=''):
 return f'<video class="film{" "+cls if cls else ""}" muted loop playsinline preload="none" data-src="/films/{name}.mp4"{f" data-tall={chr(34)}/films/{name}-tall.mp4{chr(34)}" if tall else ""} aria-hidden="true" tabindex="-1"></video>'
toggle='<button type="button" class="motion glass" aria-label="Pause film" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path class="play" d="M8 5l11 7-11 7z"/><path class="pause" d="M7 5h3.4v14H7zM13.6 5H17v14h-3.4z"/></svg></button>'
def banner(name,title,desc,extra='',still=None):
 return f'<section class="cover" data-tone="dark"><div class="scene">{photo(still or name,eager=True)}{film(name)}</div><div class="words"><h1 data-lines>{title}</h1><p>{desc}</p>{extra}</div>{toggle}</section>'

brand=a('','<svg viewBox="0 0 37 20" width="37" height="20" aria-hidden="true"><path fill="currentColor" d="M10 0h27v5H10zM5 7.5h27v5H5zM0 15h27v5H0z"/></svg><span>Stack Web Studio</span>','brand')
nav=[('services','Services'),('work/safarios','SafariOS'),('studio','Studio'),('insights','Journal')]
def links(k,extra=()):
 return ''.join(a(p,n).replace('<a ','<a aria-current="page" ' if k==p or k.startswith(p+'/') else '<a ') for p,n in [*nav,*extra])

def header(k):
 return f'''<a class="skip" href="#main">Skip to content</a><header class="bar glass">{brand}<nav aria-label="Main">{links(k)}</nav>{a('contact','Start a project','start')}<button class="menu" aria-haspopup="dialog">Menu</button></header>
<dialog id="nav" class="glass" aria-label="Menu"><div>{brand}<button class="close">Close</button></div><nav>{links(k,[('contact','Contact')])}</nav><a class="link" href="mailto:{mail}">{mail}</a></dialog>'''

def footer(k):
 ask='' if k in ('contact','testimonials') else f'''<section class="ending" data-tone="dark"><div class="scene">{photo("night")}{film("night")}</div><div><h2 data-lines>Got a website that needs&nbsp;work?</h2><p>Send us the link, or tell us about the job that eats up your day. We’ll ask a few questions, then put a plan and a price in writing.</p>{btn("contact","Start a project")}</div>{toggle}</section>'''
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
hero=f'''<section class="hero" data-tone="dark" data-stage><div class="scene">{photo('studio',eager=True)}{film('reel',True)}</div><div class="words"><h1><span><span>Websites your</span></span> <span><span>business can</span></span> <span><span>run on.</span></span></h1><div><p>We build WordPress sites, online shops and custom web apps for companies in the US and UK. Then we stay around to look after&nbsp;them.</p>{btn('contact','Start a project')}</div></div>{toggle}</section>'''
layers=[
 ('customers','What your customers see','A site that’s quick to use on a phone, where people can find what they came for and buy, book or get in touch.',[('services/web-design','Website development'),('services/wordpress','WordPress development')]),
 ('booking','What your team uses','Booking calendars, customer portals and the everyday tools that replace a pile of spreadsheets.',[('services/software','Custom web app development')]),
 ('servers','What keeps it running','Hosting, backups, updates and fixes. If something goes wrong, you have someone to call.',[('services/hosting','Managed hosting'),('services/support','Website maintenance')])]
story='<section class="story" data-tone="dark" data-stage><div class="pin"><h2>We take care of all of&nbsp;it.</h2><ol>'+''.join(f'<li><figure>{photo(i)}{film(i,cls='large')}</figure><div class="glass" data-tilt><h3>{t}</h3><p>{d}</p><p class="links">{"".join(link(p,n) for p,n in l)}</p></div></li>' for i,t,d,l in layers)+'</ol></div></section>'
approach='''<section class="approach" data-tone="light"><h2 data-lines>Your website should save your team&nbsp;time.</h2>'''+f'<figure class="near" data-clip>{photo("inbox","(max-width: 900px) 84vw, 42vw",attrs="data-drift")}</figure><figure class="far" data-speed="-9">{photo("enquiry","(max-width: 900px) 60vw, 32vw")}</figure><dl>'+''.join(f'<div><dt>{h}</dt><dd>{d}</dd></div>' for h,d in [
 ('We start with your inbox','What do people keep emailing you about before they book? Those questions tell us what your website should be answering, like your prices, your availability and the details people usually have to call for.'),
 ('We follow each enquiry','When someone fills in your form, where does it end up? We connect it to the tools your team already uses, so nobody has to type the same details twice.'),
 ('We’ll tell you what to skip','If a WordPress plugin will do the job, we’ll say so and show you how. If you’d be better off with custom software, we’ll explain what it saves you and what it costs to keep running.')])+'</dl></section>'
pictures={'wordpress':'editor','web-design':'responsive','software':'booking','hosting':'servers','support':'checks'}
second={'wordpress':'update','web-design':'menu','software':'spreadsheet','hosting':'alert','support':'form-error'}
def listing(k):
 # The list beside the names is tall on a desktop and wide on a phone, so each gets the picture that fits
 w,t=pictures[k],second[k]
 return f'<picture><source media="(min-width: 901px)" srcset="/photos/{t}-640.webp 640w, /photos/{t}.webp 1024w" sizes="46vw">{photo(w,"92vw")}</picture>'
def index(heading):
 rows=''.join(f'<li><a href="/services/{s[0]}/"><h3>{s[1]}</h3><p>{s[2]}</p>{listing(s[0])}</a></li>' for s in services)
 return f'<section class="index" data-tone="mist">{heading}<ul>{rows}</ul></section>'
product=f'''<section class="product" data-tone="slate"><div class="scape"><div data-drift>{photo("lodge")}{film("lodge",cls="large")}</div></div><h2 data-lines>We’re building our own software,&nbsp;too.</h2><div class="depth"><img class="back" data-speed="-6" src="/media/sf-tasks.png" width="1440" height="1000" alt="SafariOS task list with priorities, due times and status" loading="lazy"><img class="front" data-speed="-26" src="/media/sf-mobile-tasks.png" width="780" height="1688" alt="The same SafariOS tasks on a phone" loading="lazy"><div class="note" data-speed="-15"><div class="glass" data-tilt><h3>SafariOS</h3><p>This one’s ours. It helps safari lodges keep track of rooms, tasks, guest requests and vehicles in one place, and it can hold selected updates on the device when the signal drops. It’s still in development.</p>{link('work/safarios','See inside SafariOS')}</div></div></div></section>'''
process='<section class="process" data-tone="dark"><div class="pin"><h2>How a project&nbsp;goes</h2><ol>'+''.join(f'<li><figure>{photo(i,"(max-width: 900px) 84vw, 34vw")}</figure><h3>{t}</h3><p>{d}</p></li>' for i,(t,d) in zip(['brief','prototype','testing','launch'],steps))+'</ol></div></section>'
plain='<section class="split" data-tone="light"><h2 data-lines>How a project&nbsp;goes</h2><ol class="numbered">'+''.join(f'<li><h3>{t}</h3><p>{d}</p></li>' for t,d in steps)+'</ol></section>'
launch=f'''<section class="window" data-tone="dark"><div class="pin"><div class="scene">{photo('morning')}{film('morning')}</div><h2>We’ll be there on launch day, and&nbsp;after.</h2></div></section>'''
promise='<section class="promise" data-tone="light"><div><h2 data-lines>What we promise&nbsp;you</h2><figure data-clip>'+photo('scope','(max-width: 900px) 92vw, 42vw',attrs='data-drift')+'</figure></div><ul>'+''.join(f'<li><h3>{h}</h3><p>{d}</p></li>' for h,d in [
 ('A written scope','Before any work starts, you’ll know what’s included, what it costs and what we need from you.'),
 ('Running costs up front','We list hosting, licences and maintenance separately, so you know what you’ll pay after the build.'),
 ('No surprise extras','If you’d like something changed or added, we price it first and wait for your yes.'),
 ('A look while we build','You get a private link and can try the site yourself while there’s still time to change it.'),
 ('It’s your website','On WordPress projects you get administrator access, a plugin list and a guide to the editor.'),
 ('Help after launch','We check that enquiries reach the right people, and we can stay on for updates and fixes.')])+'</ul></section>'
covers={'wordpress-website-cost':'quote','wordpress-vs-custom':'compare','website-redesign-checklist':'sitemap','handover':'launch-check','offline':'no-signal','checkout':'shop-order'}
def journal(items,tag='h3'):
 return '<ul class="posts">'+''.join(f'<li><a href="/insights/{p[0]}/"><figure>{photo(covers[p[0]],"(max-width: 900px) 92vw, 52vw")}</figure><{tag}>{p[1]}</{tag}><p>{p[2]}</p></a></li>' for p in items)+'</ul>'
def home(items):
 return '<div class="stage" aria-hidden="true"><picture><source media="(max-aspect-ratio: 1/1)" srcset="/art/stage-tall.webp"><img src="/art/stage.webp" width="1920" height="1200" alt="" loading="lazy"></picture><canvas></canvas></div>'+hero+story+approach+index('<h2 data-lines>What we do</h2>')+product+process+launch+promise+voices(items)+f'<section class="reading" data-tone="mist"><h2 data-lines>Worth reading before you ask for a&nbsp;quote</h2>{journal(posts[:3])}</section>'
page('','Websites & custom software',home(approved),'dark')


# SafariOS case study
def shot(name,label,cls=''):return f'<button class="shot {cls}" aria-label="Enlarge {label}"><img loading="lazy" src="/media/sf-{name}.png" alt="{label}"></button>'
def shots(cap,*items):return f'<figure class="shots n{len(items)}"><div>{"".join(items)}</div><figcaption>{cap} Select a screen to enlarge it.</figcaption></figure>'
case=split('Why we started','<p class="big">A guest’s pickup time changes just before the morning drive. Who tells the driver? Who checks the room will be ready? At a lodge, one small change can land on three departments before breakfast.</p><p>We’re building SafariOS so those teams can all see the same day. Guest requests, rooms, activities, transfers and staff tasks sit together in one workspace for each property.</p>')
case+=shots('The home screen and the menu on a phone. These are development screenshots with sample data.',shot('home','SafariOS home screen'),shot('mobile-menu','SafariOS mobile navigation','phone'))
case+=split('Starting the day','<p>A guide wants to know what’s on today. A manager wants to know who’s doing it. They’re looking at the same tasks, in a table on a computer or as cards on a phone, and both show who has the job and how far along it is.</p>')
case+=shots('Tasks on desktop and phone.',shot('tasks','SafariOS task table'),shot('mobile-tasks','SafariOS tasks on a phone','phone'))
case+=split('Is the room ready?','<p>A room can be free to book and still have a broken shower. The rooms board shows what’s available and its current status, and the maintenance queue shows what needs fixing and who’s on it.</p>')
case+=shots('Room status and the maintenance queue.',shot('rooms','SafariOS rooms board'),shot('maintenance','SafariOS maintenance queue'))
case+=split('Keeping track of vehicles','<p>You can’t promise an airport pickup or a game drive without a vehicle to do it. SafariOS keeps mileage, maintenance and vehicle status in the same place as everything else.</p>')
case+=shots('Fleet records.',shot('fleet','SafariOS fleet overview'))
case+=split('When there’s no signal','<p>Guides are often a long way from reception. They can still log a sighting, and supported updates, including selected tasks, housekeeping and transfer actions, wait on the device until the connection comes back. “Queued” means the change is still on that device. “Synced” means the server has it.</p><p>Other edits still need a connection. We make that clear on screen, because someone on the next shift may be relying on that update.</p>')
case+=split('How it’s built','<p>The web app runs on Next.js and TypeScript, with a Python API and a PostgreSQL database. Longer jobs run in the background. You can use it with just a keyboard, in light or dark mode, and with animation turned down.</p>'+faq([
 ('How does the assistant work?','When it’s switched on, the assistant can search the lodge documents you’re allowed to see and help group owners compare the figures they have access to. It needs an AI service that’s set up separately. Staff can check where an answer came from and review anything it suggests doing.'),
 ('Is SafariOS available yet?','Not yet. What you see here is a development build with sample records, and we’re still testing the deployment and live integrations. If you run a lodge and want to talk about how your team works, we’d love to hear from you.')])+'<p>'+btn('contact','Ask about SafariOS','?service=safarios')+'</p>')
page('work/safarios','SafariOS',banner("lodge","SafariOS","Software we’re building to help safari lodges run guest services, daily tasks, rooms and transfers. It’s still in development, and these are its real screens with sample data.")+case+further([('services/software','Custom web app development'),('insights/offline','How offline data works')])
 +'<dialog id="zoom" aria-label="Enlarged screen"><button class="close">Close</button><img alt=""></dialog>','dark')




# Services
general=faq([
 ('What will it cost?','It depends on the layouts you need, how much content has to move, what the site connects to and how much support you’d like. We quote each project individually and list the running costs separately. If the plan changes, we’ll price the change before we start on it.'),
 ('When can we launch?','Usually it comes down to how quickly the content, approvals and connections to other tools come together. We’ll look at those with you first, then agree dates for the first design, the working build and the final checks.'),
 ('Can you take over a website someone else built?','Yes. Send us the link and we’ll tell you how it’s holding up and what’s worth keeping. If we need to look behind the scenes, we’ll arrange limited access separately. Please don’t email us your passwords.'),
 ('What happens after launch?','We check that your forms, emails and connections work on the live site. If you’d like us to keep looking after it, we’ll agree a schedule for updates, monitoring and small improvements.')])
page('services','Services',banner('row','Services','Whether you need your first website, a better one or someone to look after the one you’ve got, here’s how we can help.')+index('')+plain+split('Questions we get asked',general),'dark')
for k,name,desc,ask,story_,items,follow in services:
 q,answer,related=answers[k]
 h3,intro,*pairs=questions[k]
 body=banner(pictures[k],name,desc,btn("contact","Talk to us about it","?service="+k))
 body+=f'<section class="tale" data-tone="light"><h2 data-lines>{ask}</h2><figure data-clip>{photo(second[k],"(max-width: 900px) 92vw, 36vw",attrs="data-drift")}</figure><p class="big">{story_}</p><p>{follow}</p></section>'
 body+=split('What you get','<ul class="includes">'+''.join(f'<li>{x}</li>' for x in items.split('|'))+'</ul>')
 body+=split(h3,f'<p>{intro}</p>'+faq([(q,answer),(pairs[0],pairs[1]),(pairs[2],pairs[3])]))
 page('services/'+k,name,body+further(related),'dark')


# Studio
roles=[
 ('Project lead','The person you’ll talk to most. They turn our conversations into a plan, chase the open questions and tell you when a decision will affect the timing or the cost.'),
 ('Design','We work on the words and the layout together, because one changes the other. You’ll see a key page on a phone and a laptop early on, while it’s still easy to rethink.'),
 ('Development','We build the pages, the editor and the connections to your other tools. We’ll show you work in progress and ask you to try everyday jobs, like adding a new colleague or changing a price.'),
 ('Hosting and care','We check backups, domains and email before we switch anything over. After launch we can take care of updates and help you decide what to improve next.')]
page('studio','Studio',banner('studio','The people who build your site also look after&nbsp;it.','We’re a remote studio that makes websites and web apps for businesses in the US and UK. You deal with one team from the first call to the updates after launch.')
 +f'<figure class="wide" data-grow>{photo("desk","100vw",attrs="data-drift")}</figure>'
 +split('Who does what','<dl class="roles">'+''.join(f'<div><dt>{t}</dt><dd>{d}</dd></div>' for t,d in roles)+'</dl>')
 +voices(approved)+promise
 +split('Let’s have a chat',photo('meeting','56vw')+'<p class="big">Bring a link to your site, or show us the job that takes up too much of your day.</p><p>We’ll talk about what’s worth keeping and what needs to change. If we’re not the right people for it, we’ll tell you.</p>'),'dark')


# Journal
for slug,title,dek,copy in posts:
 page('insights/'+slug,title,f'<article class="post">{opening(title,dek)}<figure class="wide" data-grow>{photo(covers[slug],"100vw",attrs="data-drift")}</figure>'+''.join(split(t,f'<p>{p}</p>') for t,p in copy)+'</article>'+further(guideLinks[slug]))
page('insights','Journal',banner('reading','Journal','Plain advice on buying a website, launching it and looking after it.')+f'<section class="reading flush">{journal(posts,"h2")}</section>','dark')


# Contact and feedback. Both forms prepare an email, nothing is sent to a server.
def form(review=False):
 fields='<label>Your name<input name="Name" required autocomplete="name" maxlength="90"></label><label>Email<input name="Email" type="email" required autocomplete="email"></label>'
 if review:fields+='''<label>Company or project<input name="Project"></label><label>Written feedback (optional)<textarea name="Feedback" rows="4" placeholder="What changed for you after the project?"></textarea></label><label class="check"><input type="checkbox" name="Publication" value="Please contact me for approval before publishing"> I’m open to sharing this publicly after I approve the final version.</label>'''
 else:fields+='''<label>What do you need?<select name="Service"><option>I’m not sure yet</option>'''+''.join(f'<option>{s[1]}</option>' for s in services)+'''<option>SafariOS</option></select></label><label>Tell us about it<textarea rows="5" required name="Details" maxlength="1200" placeholder="What would you like to change? Add a link, a budget or a deadline if you have one."></textarea></label>'''
 return f'''<form id="brief" novalidate>{fields}<button class="btn" data-magnet><span>Review email</span></button><p class="note">You can read it through first, then send it from your own email app.</p><p class="status" role="status"></p></form><div id="review" hidden><h2>Your email</h2><pre></pre><p>You’ll send this from your email app. {'Download your recording and attach it there.' if review else ''}</p><a class="btn"><span>Open email app</span></a><button id="edit">Edit</button><button id="copy">Copy text</button></div>'''
page('contact','Contact',f'''<section class="contact" data-tone="dark"><div class="scene">{photo('meeting',eager=True)}{film('meeting')}</div><div><h1 data-lines>Tell us what you&nbsp;need</h1><p>Tell us what you’d like to happen and send a link to your current site if you have one. We’ll read it, ask about anything that isn’t clear and put together a quote for you.</p><p>Rather just email us?<br><a class="link" href="mailto:{mail}">{mail}</a></p></div><div class="glass">{form()}</div>{toggle}</section>''','dark')
record='''<section class="split recording" id="feedback"><h2>Say it out loud</h2><div><p>What did you need help with, and how did it turn out? A minute is plenty.</p><canvas width="800" height="120" aria-hidden="true"></canvas><div class="recorder"><button id="record" class="btn"><span>Record voice note</span></button><time>0:00</time></div><p id="notice" role="status">Record up to two minutes, or choose an audio file.</p><label class="pick">Choose audio<input type="file" accept="audio/*"></label><div id="take" hidden><audio controls></audio><a download>Download note</a><button id="discard">Remove</button></div></div></section>'''
page('testimonials','Share feedback',opening('Worked with us? Tell us how it went.','Leave a voice note, write a few lines or do both. We won’t publish anything until you’ve approved it.')+record+split('Write it down',f'<p>If you recorded a note, download it first so you can attach it to your email.</p>{form(True)}'))
page('privacy','Privacy',opening('Privacy')+split('Email',f'<p>Our forms write an email on your own device, and we only get your details if you send it. We use them to reply to you and plan your project. If you’d like to see or delete what we hold, email <a href="mailto:{mail}">{mail}</a>.</p>')+split('Voice notes','<p>The recorder asks to use your microphone. Your recording stays in this tab until you remove it or leave the page, and anything you download stays on your device. We only get a recording if you attach it and send it to us.</p>')+split('Browsing','<p>Our hosting provider may keep technical logs of visits to the site. We don’t use advertising pixels.</p>'))


# Old addresses
def redirect(path,target):
 folder=Path(path);folder.mkdir(parents=True,exist_ok=True)
 (folder/'index.html').write_text(f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Stack Web Studio</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=/{target}/"></head><body><a href="/{target}/">Continue to {target}</a></body></html>')
for old,new in [('impact','studio'),('about','studio'),('team','studio'),('latest','insights'),('insights/offline-first','insights/offline'),('insights/wordpress','services/wordpress'),('services/portfolio','services/web-design'),('services/ecommerce','services/web-design'),('projects','work/safarios'),('work','work/safarios')]:redirect(old,new)
for slug in ['ecommerce-storefront','corporate-website','portfolio-site','saas-web-app','listings-platform','landing-page-funnel']:redirect('projects/'+slug,'work/safarios')
publish_files()
(site/'404.html').write_text(shell('<title>Page not found | Stack Web Studio</title><meta name="robots" content="noindex">','404',opening('We can’t find that page','The link may be old, or the page may have moved. You could try our services or go back to the homepage.',btn('services','See services')+link('','Go to the homepage'))))

# Layout preview with placeholder testimonials, for local use. It is only built with PREVIEW=1, never for the live site.
slots=json.loads((root/'preview'/'slots.json').read_text())
(site/'testimonials-preview').mkdir(exist_ok=True)
(site/'testimonials-preview'/'index.html').write_text(shell('<title>Testimonials preview | Stack Web Studio</title><meta name="robots" content="noindex,nofollow">','preview',opening('Testimonials preview','This page shows how client quotes and voice notes will look. Everything in it is a placeholder. It is not part of the live site.')+voices(slots)))
