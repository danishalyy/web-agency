from search import metadata,publish_files
from pathlib import Path
from html import escape as e
import os
os.chdir(Path(__file__).resolve().parent.parent/'public')
mail='hello@stackwebstudio.com'
arrow='<svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 20 20 4M4 4h16v16"/></svg>'
def a(path,title,c=''):return f'<a class="{c}" href="/{path.strip("/")+"/" if path else ""}">{title}</a>'
def btn(path,title):return a(path,title+arrow,'btn')
brand=a('','<img src="/mark.svg" alt="" width="37" height="20">Stack Web Studio','brand')
nav=[('work','Work'),('services','Services'),('studio','Meet the team'),('testimonials','Testimonials'),('insights','Journal'),('contact','Contact')]
links=''.join(a(k,v) for k,v in nav)
email=f'<a class="line" href="mailto:{mail}">{mail}</a>'
head=f'''<header>{brand}<div>{a('contact','Let’s talk '+arrow,'talk')}<button id="menu" aria-haspopup="dialog">Menu <b></b></button></div></header>
<dialog id="nav" data-lenis-prevent><div class="top">{brand}<button class="close">Close ×</button></div><nav>{links}</nav>{email}</dialog>'''
foot=f'''<footer><div><small>Have a project in mind?</small>{a('contact','Let’s talk '+arrow,'big')}</div><nav>{links}</nav><div class="bottom">{brand}{email}{a('privacy','Privacy')}<button id="up">Back to top ↑</button></div></footer>
<dialog id="zoom" data-lenis-prevent><button class="close">Close ×</button><img alt="Expanded project screen"></dialog>'''
def page(k,t,d,body,dark=False):
 assets='<link rel="stylesheet" href="/reviews.css"><script defer src="/reviews.js"></script>' if 'id="reviews"' in body else ''
 p=Path(k);p.mkdir(exist_ok=True,parents=True)
 (p/'index.html').write_text(f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">{metadata(k,t,mail)}<link rel="icon" href="/mark.svg"><link rel="preload" as="font" href="/inter.woff2" type="font/woff2" crossorigin><link rel="stylesheet" href="/studio.css"><link rel="stylesheet" href="/motion.css"><link rel="stylesheet" href="/agency.css"><script defer src="/motion.js?v=2"></script><script defer src="/media/lenis.js"></script><script defer src="/studio.js"></script>{assets}</head><body class="{'night' if dark else ''}">{head.replace('href="/'+k.split('/')[0]+'/"','aria-current="page" href="/'+k.split('/')[0]+'/"') if k else head}<main>{body}</main>{foot}</body></html>''')
def intro(label,title,desc=''):return f'<section class="intro"><small>{label}</small><h1>{title}</h1><p>{desc}</p></section>'
def block(title,desc,more=''):return f'<section class="text reveal"><h2>{title}</h2><div><p>{desc}</p>{more}</div></section>'
def photo(path,alt):return f'<div class="wide"><img loading="lazy" src="/{path}" alt="{alt}"></div>'
def row(k,title,copy):return a(k,f'<h3>{title}</h3><p>{copy}</p>'+arrow,'row reveal')
def faq(q,b):return f'<details><summary>{q}</summary><p>{b}</p></details>'
services=[
('wordpress','WordPress development','Our WordPress development services cover new business websites and redesigns. Your team can edit pages, update fees and publish new services in WordPress.','Which parts change most often?','A dental practice might change fees in six places. We can store each fee once and show it wherever patients need it. We map those relationships before we design the editor.','Custom blocks and templates|Content migration and URL redirects|Editor roles and training','We’ll test a real edit with you, from saving a draft on staging to publishing it. You get a guide to the blocks, a plugin list and administrator access.','willow'),
('web-design','Website development','We design and develop responsive business websites and ecommerce stores for US and UK companies, including mobile navigation, product pages and enquiry forms.','What brought someone here?','For a restaurant it might be the price of dinner or whether they can walk in tonight. We sketch that short journey on a phone first. Then we work out where the longer story fits.','Site map and page copy plan|Responsive design and front-end development|Forms, ecommerce and analytics setup','Before launch we check forms, keyboard navigation, page speed, search previews and redirects. We also walk your team through the edits they’ll make most often.','halfpast'),
('software','Custom web app development','Booking tools, customer portals and the software your team uses between shifts.','Show us the spreadsheet.','Walk us through a normal day, including what you copy into a message or double-check by phone. We start with a working version of one task so the people doing it can tell us what we missed.','Workflow mapping and prototypes|Roles, data models and integrations|Testing, deployment and technical documentation','We agree on what each role can see, how changes are logged and what happens when a request fails. We test a complete workflow together before expanding to the next one.','safari'),
('hosting','Managed hosting','A place to run your site, with backups, uptime checks and someone to call when something goes wrong.','What happens if the site goes down?','We start with a list of everything that has to work, from domain renewal to order confirmation emails. We agree on recovery priorities, backup frequency and who should hear about an outage.','Hosting and DNS migration|TLS certificates and monitoring|Scheduled backups and restore checks','We move a copy first, test it on the new host and keep a way back during the switch. After the move, we test email delivery and check that existing links still work.','alder'),
('support','Website maintenance','Regular updates, fixes and small improvements after your site goes live.','What keeps getting put off?','A contact form that sometimes fails. A slow product gallery. An update nobody wants to install on a Friday. We check the site, order fixes by risk and agree on a monthly scope.','Core and plugin updates|Bug fixes and browser checks|Maintenance reports and next steps','We back up before changes, test the agreed journeys and record what changed. Bigger pieces of development get a separate estimate before work begins.','nori')]
def serviceNotes(k,n):
 questions={
 'wordpress':('What should I bring?','A list of the people who edit your site and three changes you make often. If you have a current WordPress site, send the public URL and tell us which parts of the editor slow you down.','Will my old links still work?','We inventory the existing URLs, match each page to its new home and test the redirect list before the switch. This includes links to useful downloads.','Can different people publish and edit?','Yes. An author can draft a post while an editor reviews it. We’ll set up the roles together and check what each person can see before launch.'),
 'web-design':('Where do we start?','Send your current site if you have one, one page you like and the main thing a visitor should be able to do. For a shop, include a typical product with its sizes, prices and shipping rules.','Can we launch in stages?','Yes. For example, a practice can launch with treatment pages, fees and a working enquiry form while we prepare a larger library of patient resources.','What do you check on mobile?','We test the whole journey with a touch keyboard open. That includes selecting options, fixing an invalid field and finding the confirmation after submitting a form.'),
 'software':('What should we show you?','Bring a sample form, spreadsheet or screen recording with private details removed. Walk us through one ordinary day and one day when something went wrong.','How do you keep the first release small?','We choose one task, agree on who can perform it and write down how to tell it worked. A booking tool might start with creating, changing and cancelling a booking at one property.','Can it connect to our other tools?','We review the provider’s documentation, test access and usage limits. We also agree on which system owns the record and how to handle a failed update.'),
 'hosting':('Planning a move?','Tell us who manages the domain, where email is hosted and when the site is busiest. A public link is enough for the first conversation. Please keep credentials out of email.','Will changing hosts affect email?','It can if the mail records change. We check the existing DNS records, preserve the entries used by your mail provider and test site notifications after the move.','How often will you back up our site?','We base the schedule on how often data changes and how much work you could afford to repeat. We document the retention period, storage location and restore process in your plan.'),
 'support':('What needs attention first?','Send the page address, the device you used and what you expected to happen. Tell us if an issue blocks sales or enquiries so we can prioritise it.','What does a maintenance report include?','You get a list of updates, the checks we ran afterwards and any changes we recommend. We separate urgent fixes from improvements that can wait.','How quickly can you respond?','We agree on coverage hours, response targets and escalation contacts in your plan. We’ll also define what counts as an urgent issue for your business.')}
 h,d,q,r,u,v=questions[k]
 return block(h,d,faq(q,r)+faq(u,v)+a('contact', 'Discuss your project '+arrow,'btn prefill'))
def processSteps():
 return '<section class="roadmap"><small>Working with us</small><h2>From first call to launch.</h2>'+''.join(f'<div class="reveal"><small>0{i+1}</small><h3>{title}</h3><p>{detail}</p></div>' for i,(title,detail) in enumerate([
 ('Agree on the brief','We review the current site or workflow with you. You get a written scope, a cost breakdown and a list of what we need before we can start.'),
 ('Try the important part','We share a design or prototype of one complete task. Try booking a visit, updating a price or inviting a colleague while there’s still room to make changes.'),
 ('Build and check','You get a private link to the working build. We test it on different devices, track issues in one list and agree on what must be fixed before launch.'),
 ('Launch and follow up','Once the site is live, we check that enquiries reach the right people and show your team how to make everyday updates.')]))+'</section>'

def serviceRows():return '<section class="list">'+''.join(row('services/'+s[0],s[1],s[2]) for s in services)+'</section>'
slogo='<span class="slogo"><img src="/media/safari.svg" alt="">Safari<span>OS</span></span>'
def title(h,k='',label=''):return f'<section class="title reveal"><h2>{h}</h2>{btn(k,label) if k else ""}</section>'
# Independent interface fragments, intentionally without attached projects.
studies=[
 ('brava0','Houses by the sea','Architecture','Browse collection','full'),
 ('nori1','Thrown by hand.','New objects','View the range','half'),
 ('terrain','Into the wind','Cycling','The summer edit','sport'),
 ('mara0','Index of portraits','Photography','Selected frames','pairStudy'),
 ('scent','A trace of amber','Fragrance','Discover notes','full'),
 ('sotto2','Made every morning','Kitchen','Our menu','half'),
 ('mara1','In motion','Performance','View series','full'),
 ('web','A slower pace.','Retreats','Find a room','framed'),
 ('coffee','Single origins','Coffee','Explore roasts','half'),
 ('brava3','Cabin archive','Architecture','The forest house','full'),
 ('fieldwork2','Land in bloom','Gardens','Field notes','framed'),
 ('audio','All you hear.','Sound','Explore sound','sport'),
 ('scent','Eau de parfum','Scent library','50 ml    /    100 ml','half'),
 ('fieldwork3','A garden of your own','Planting','Start planning','full'),
 ('mara2','Postcards from Italy','Travel','Read the story','framed'),
 ('audio','Studio wireless','Over-ear','Technical details','half'),
 ('nori2','Everyday objects','Stoneware','The collection','pairStudy'),
 ('terrain','The long ride','Journal','Inside the race','full'),
 ('sotto1','A seat at our table','Dining','Reserve a table','full'),
 ('brava1','Rooms filled with light','Interiors','Visit the house','half'),
 ('mara3','Salt air','Editorial','Open series','full'),
 ('nori0','Objects for the table','Home','Shop the edit','framed'),
 ('fieldwork1','Private gardens','Landscapes','Site visits','half'),
 ('sotto0','A taste of Rome','Pasta','Our kitchen','full')]
dimensions={n:(w,h) for n,w,h in (row.split() for row in (Path(__file__).resolve().parent/'dimensions.txt').read_text().splitlines())}
def thumbnail(img,layout):
 name=img+'.webp'
 url=('/media/' if img in ('coffee','web','scent','audio','terrain') else '/studies/')+name
 w,h=dimensions['400-'+name]
 sizes='(max-width: 680px) 27vw, (max-width: 940px) 18vw, 14vw' if layout in ('half','pairStudy') else '(max-width: 680px) 50vw, (max-width: 940px) 34vw, 25vw'
 return f'<img width="{w}" height="{h}" src="{url}" srcset="/thumbnails/400-{name} 400w, /thumbnails/640-{name} 640w" sizes="{sizes}" alt="" loading="lazy" decoding="async" fetchpriority="low">'
def tile(i):
 img,heading,kind,action,layout=studies[i]
 pic=thumbnail(img,layout)
 if layout=='pairStudy':pic+=thumbnail('mara1' if img=='mara0' else 'nori3',layout)
 return f'<button class="study {layout} palette{i%5}" aria-description="Enlarge design study" aria-haspopup="dialog"><span class="paper"><span class="minihead"><b>{kind}</b><span aria-hidden="true">About　　 Index　　 ☰</span></span><span class="pics">{pic}</span><span class="micro"><strong>{heading}</strong><span>{action}　↗</span></span></span></button>'
def wall(home=False):
 lead='<h2>Design studies.</h2>' if home else '<h1>Work.</h1>'
 contents=''
 for j in range(4):
  cells=''.join(tile(j*6+i) for i in range(4 if home else 6))
  contents+=f'<div class="lane"><div class="belt"><div>{cells}</div></div><span class="pauseFlag">Paused</span></div>'
 return f'''<section class="gallery {'tease' if home else 'complete'}"><div class="galleryTop">{lead}<p>Interface studies from the studio. Select a screen to see the layout up close.</p><button class="hold" aria-pressed="false">Pause motion</button></div><div class="wall" data-nosnippet>{contents}</div></section><dialog id="inspect" data-lenis-prevent><button class="close">Close ×</button><div class="preview"></div><small>Studio design study</small></dialog>'''
down='<a class="continue" href="#approach" aria-label="Scroll to our approach"><svg width="26" height="26" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M14 2v23M4 15l10 10 10-10"/></svg></a>'
hero=f'''<section class="overture"><div class="fold"><img width="1817" height="866" src="/media/fold.webp" srcset="/media/fold-small.webp 1000w, /media/fold.webp 1817w" sizes="100vw" alt="" fetchpriority="high"></div><div class="heroText"><h1><span>Websites &amp;</span> <span>custom software.</span></h1><a class="discuss" href="/contact/">Start a project {arrow}</a></div>{down}</section>'''
why='''<section id="approach"><small>Why Stack Web Studio</small><h2>A better website should mean less work for your team.</h2><div class="proofs">'''+''.join(f'<article class="reveal"><small>0{i+1}</small><h3>{h}</h3><p>{d}</p></article>' for i,(h,d) in enumerate([
 ('We start with your inbox.','What do customers keep asking before they book? We use those questions to decide where to put prices, availability and the details people usually have to call for.'),
 ('We follow the enquiry.','Once someone hits send, where do their details go? We connect your forms to the tools your team already uses, so nobody has to copy the same information twice.'),
 ('We’ll tell you what to skip.','If a WordPress plugin can do the job, we’ll show you how. When custom software makes more sense, we’ll explain what it saves you and what it costs to maintain.')]))+'</div></section>'
film='''<div class="weave"><video loop muted playsinline preload="none" poster="/media/weave.webp" aria-label="Abstract loop of interwoven cobalt fibres"><source media="(max-width: 760px)" src="/media/weave-mobile.mp4" type="video/mp4"><source src="/media/weave.mp4" type="video/mp4"></video><button class="filmToggle" aria-label="Pause animation">Ⅱ</button></div>'''
focus='<section class="focus"><div><small>Services</small><h2>From first build to ongoing care.</h2><p>Stack Web Studio is a remote web development agency serving businesses in the US and UK. We design WordPress websites, build online stores and custom web apps, and provide ongoing hosting and maintenance.</p></div><div>'+''.join(a('services/'+s[0],s[1]+arrow) for s in [services[i] for i in [0,1,2,3,4]])+'</div></section>'
def relatedLinks(pairs):
 return '<section class="reading"><h2>Explore further</h2><div>'+''.join(a(k,n+' '+arrow) for k,n in pairs)+'</div></section>'
# Placeholder content only. Keep sample labels until approved material is available.
stories=[
 ('Maya Rowland',1,'We used to call the developer every time a price changed. Last week I updated the whole list myself, between appointments.',1),
 ('Arun Kapoor',2,'Every enquiry used to land in one inbox. Now it goes straight to the right branch, with the customer’s notes attached.',0),
 ('Helen Langford',3,'They asked me to show them how I add a project. That ten-minute call changed the whole editor. I can finally publish a job from my phone.',0),
 ('Marcus Bennett',4,'We tested a complicated order together. Two gifts, two addresses, one receipt. They caught a problem on the packing slip that we’d missed.',0),
 ('Elise Porter',5,'They suggested keeping our shop and fixing the checkout. I’d gone into that first call expecting to replace everything.',0),
 ('Daniel Mercer',6,'The best part of the walkthrough was when they switched off the Wi-Fi. We could see exactly which entries were saved and which ones still had to sync.',2),
 ('Leila Abbas',7,'The first thing I noticed was how quiet the phone was on Monday. Patients could finally find the new opening hours and parking details.',0),
 ('James Thornton',8,'I sent them a photo of our booking diary. The calendar they built still feels familiar, but now both workshops can see the same changes.',0),
 ('Nia Ellis',9,'I asked if we could change the order of the collections ourselves. They showed me how on a call, then sent a recording for the rest of the team.',0),
 ('Paul Marlow',10,'They let the photographs do the talking. On a phone I can swipe through a whole series without losing my place, which was the detail I cared about most.',0)]
peaks=[[10,52,84,98,58,18,47,58,60,82,76,83,92,56,69,57,72,52,48,21,59,88,68,72,55,63,45,87,54,30,50,52,14,12,27,67,66,52,34,14],[83,77,74,72,48,88,60,78,53,82,58,53,55,41,53,77,44,81,57,50,63,46,76,98,54,57,81,59,52,37,80,52,59,39,89,38,90,87,41,45]]
def storyCard(story):
 name,n,quote,voice=story
 avatar=f'<img class="face" alt="" src="/media/avatars/portrait-{n}.jpg" loading="lazy" width="48" height="48" draggable="false">'
 stars='<div class="rating" role="img" aria-label="Sample rating, five stars">'+5*'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="m12 1 3.4 7.1 7.8 1.1-5.7 5.5 1.4 7.8-6.9-3.7-6.9 3.7 1.4-7.8L.8 9.2l7.8-1.1Z"/></svg>'+'</div>'
 content=f'<blockquote>“{quote}”</blockquote>'
 if voice:
  bars=''.join(f'<i style="height:{v}%"></i>' for v in peaks[voice-1])
  content=f'''<div class="note"><button type="button" aria-label="Play sample voice note from {name}"><svg aria-hidden="true" viewBox="0 0 20 20"><path fill="currentColor" d="M5 2.5 18 10 5 17.5z"/></svg></button><div class="levels">{bars}<input type="range" min="0" max="100" step="0.1" value="0" aria-label="Seek in voice note from {name}"></div><span class="duration">0:08</span><audio preload="none" src="/media/sample{voice}.mp3" aria-label="Synthetic voice sample from {name}"></audio></div><span class="srText">Fictional sample. {quote}</span>'''
 return f'''<article class="reviewCard"><div class="identity">{avatar}<h3>{name}</h3></div><div class="score">{stars}<span>{"AI voice sample" if voice else "Sample review"}</span></div>{content}</article>'''
def reviews(home=False):
 tag='h2' if home else 'h1'
 strips=''.join('<div class="reviewRow" role="group" tabindex="0" aria-label="Sample reviews, use left and right arrows to browse">'+''.join(storyCard(story) for story in group)+'</div>' for group in [stories[:5],stories[5:]])
 return f'''<section class="reviews" id="reviews" data-nosnippet><div class="reviewTitle"><small>Stack Web Studio</small><{tag}>Client <span>reviews.</span></{tag}><p>These examples use fictional names, reviews and ratings, stock portraits and AI-generated voices.</p></div>{strips}<div class="reviewTools"><button type="button" aria-label="Previous reviews">←</button><button type="button" class="stopReviews" aria-pressed="false">Pause</button><button type="button" aria-label="Next reviews">→</button></div><a class="contribute" href="{"/testimonials/" if home else ""}#feedback">Share feedback {arrow}</a></section>'''

home=hero+why+wall(True)+'<section class="more">'+btn('work','More from the studio')+'</section>'+focus+reviews(True)+film+block('How we work','We work remotely with US and UK teams. Tell us what your customers need, where your team loses time and what you already have. We’ll put together a project scope and an individual quote.',btn('studio','Meet the team'))
home+=relatedLinks([('insights/wordpress-website-cost','What affects a WordPress quote?'),('insights/wordpress-vs-custom','WordPress or custom development?'),('insights/website-redesign-checklist','Planning a website redesign')])
page('','Websites & custom software','Design, WordPress, custom development, hosting and support from Stack Web Studio.',home,True)
feature=a('work/safarios',f'<div>{slogo}<h2>A day at the lodge.</h2><p>Inside our software for lodge operations, from room checks to field work without a signal.</p><span class="btn">Inside SafariOS {arrow}</span></div><img loading="lazy" src="/media/sf-home.png" alt="SafariOS home screen">','feature')
page('work','Work','Design studies and a look inside our own software.',wall()+block('Studio software','Our design studies explore individual interfaces. For a closer look at the engineering behind a working product, here’s what we’re building at the studio.')+feature,True)
def shot(path,label):return f'<button class="shot" aria-label="Enlarge {label}"><img loading="lazy" src="/{path}" alt="{label}"><span>+</span></button>'
def pair(left,right,cap,cls=''):
 return '<section class="pair '+cls+'">'+shot('media/sf-'+left+'.png',left.replace('-',' '))+shot('media/sf-'+right+'.png',right.replace('-',' '))+'</section><section class="cap">'+cap+' · Select a screen to enlarge</section>'
case=f'<section class="cover"><div><small>Studio product / Custom software</small><h1>{slogo}</h1><p>SafariOS is lodge management software we’re developing for guest services, daily tasks, rooms and transfers.</p></div></section>'
case+=block('The handover','A guest’s pickup time changes just before the morning drive. Who tells the driver? Who checks that the room will be ready? At a lodge, one change can affect three departments before breakfast.','<p>We’re building SafariOS to give those teams a shared record of the day. It brings guest requests, room readiness, activities, transfers and staff tasks into a workspace for each property.</p>')+pair('home','mobile-menu','Home and mobile navigation. Development screenshots with sample data','dashboard')
case+=block('The morning briefing','A guide needs a list of tasks for the day. A manager needs to see who is responsible. The same work appears in a desktop table and in cards on the phone, with the assignee and status kept together.')+pair('tasks','mobile-tasks','Tasks on desktop and phone','dashboard')
case+=block('Is the room ready?','A room can be available for booking and still need a repair. The rooms board shows inventory and current status, while the maintenance queue keeps the issue and its owner visible.')+pair('rooms','maintenance','Room status and the maintenance queue')
case+=block('Beyond the front desk','Airport pickups and drives depend on the vehicles available. Fleet records bring mileage, maintenance and vehicle status into the lodge workspace.')+ '<section class="fleet">'+shot('media/sf-fleet.png','Fleet overview')+'</section>'
case+=photo('media/lodge.webp','A lodge office with a radio, tablet and paper logbook')+block('Out of range.','A guide can log a sighting away from reception. Supported updates, including selected tasks, housekeeping and transfer actions, wait on the device until the connection returns. “Queued” means the change is still on that device. “Synced” means the server has acknowledged it.','<p>Other edits still need a connection. We show that distinction because it matters when someone on the next shift is counting on an update.</p>')
case+=block('Inside the build','The web app uses Next.js and TypeScript, a Python API and PostgreSQL. Background jobs handle longer tasks. The interface supports keyboard navigation, light and dark themes and reduced motion.',faq('How does the assistant work?','When enabled, the assistant can search permitted lodge documents and help group owners compare authorised metrics. It requires a separately configured inference service. Staff can inspect sources and review proposed actions.')+faq('Is SafariOS available yet?','SafariOS is in development. These are screens from a development build and show sample records. Deployment checks and live integration testing are still under way. We welcome questions about specific lodge workflows.')+btn('contact','Ask about SafariOS'))
page('work/safarios','SafariOS','Inside our lodge operating system, from housekeeping and transfers to offline field work.',case+relatedLinks([('services/software','Custom web app development'),('insights/offline','How offline data works')]),True)
process=block('Working together','We start with a short conversation. Bring a link, a rough sketch or the thing that keeps going wrong.',faq('What will it cost?','We quote each project individually based on the layouts, content migration, integrations and support you need. You’ll get an estimate with recurring costs listed separately. If the scope changes, we price the change before starting it.')+faq('When can we launch?','The biggest variables are usually content, approvals and integrations. We set a launch window after reviewing them with you and agree on dates for the first design, working build and final checks.')+faq('Can you take over an existing website?','Yes. Start with the public URL. We’ll check how it works and explain what we can keep. If we need a closer look, we’ll arrange limited access separately. Please keep passwords out of email.')+faq('What happens after launch?','We check that forms, emails and integrations work on the live site. If you’d like ongoing support, we can agree on a schedule for updates, monitoring and small improvements.'))
examples=[
 ('Editing without a developer','Change a treatment fee once and update it across every page where it appears.','media/proofs.webp'),
 ('A shop that remembers the details','A customer buys one roast for two different brewers. The bag keeps the grind choice for each item.','media/coffee.webp'),
 ('A reliable field log','A field engineer can work offline. The log distinguishes an edit waiting on a phone from one the office has received.','media/hosting.webp'),
 ('Moving a live site','We check DNS, test a copy, plan the switch and verify that orders and notification emails still go through.','media/chip.webp'),
 ('A safer update routine','Test a plugin update on a copy first. Check the booking form and confirmation email before touching the live site.','media/web.webp')]
def serviceAnswer(slug):
 content={
 'wordpress':('What does WordPress development include?','We design reusable page templates and custom editor blocks, move existing content and check old links. For a redesign, we first review the current theme and plugins so we can keep what still works.',[('insights/wordpress-website-cost','WordPress cost guide'),('insights/wordpress-vs-custom','WordPress or a custom app?'),('services/support','WordPress maintenance')]),
 'web-design':('Can you redesign an existing business website?','Yes. We start with the pages that already bring in enquiries. For each page we agree on what to keep, what to rewrite and where the old URL should lead. Then we test mobile navigation, forms and checkout before launch.',[('insights/website-redesign-checklist','Website redesign checklist'),('services/wordpress','WordPress development'),('insights/checkout','Checkout testing')]),
 'software':('How do you scope a custom web application?','Start with one workflow. For a customer portal, that might be signing in, checking an order and requesting a change. We identify the data, permissions and integrations needed to complete that task before estimating the first release.',[('work/safarios','Lodge software case study'),('insights/offline','Offline data in web apps'),('insights/wordpress-vs-custom','Choosing a platform')]),
 'hosting':('What is managed hosting?','Managed hosting means a provider looks after the environment that runs your site. Our hosting work covers monitoring, certificates, backups and restore checks. Changes to page content or application features are scoped separately.',[('services/support','Website maintenance'),('insights/website-redesign-checklist','Migration checklist')]),
 'support':('What is included in website maintenance?','A maintenance plan covers agreed updates, bug fixes and testing. For WordPress, we check the core software, theme and plugins, then test key actions like a booking or purchase. The frequency depends on how often the site changes.',[('services/hosting','Managed hosting'),('services/wordpress','WordPress services'),('insights/wordpress-website-cost','Ongoing costs')])}
 return content[slug]

def serviceIndex():
 rows=''
 for count,i in enumerate([0,1,2,3,4]):
  k,n,d,q,story,items,*_=services[i]
  rows+=f'''<details name="expertise" {'open' if not count else ''}><summary><small>0{count+1}</small>{n}</summary><article><p>{d}</p><ul>{''.join('<li>'+x+'</li>' for x in items.split('|'))}</ul>{a('services/'+k,'Explore '+n.lower().replace('wordpress','WordPress')+' '+arrow)}</article></details>'''
 return '<section class="offer"><div><h1>Services<em>.</em></h1><p>We provide WordPress and website development services for US and UK businesses. Choose a service to explore the scope, from your first site to ongoing support.</p>'+btn('contact','Talk to us')+'</div><div>'+rows+'</div></section>'
page('services','Services','Design, engineering, hosting and ongoing support.',serviceIndex()+photo('media/proofs.webp','Reviewing a set of design proofs')+processSteps()+process)
for i,(k,n,d,q,story,items,follow,related) in enumerate(services):
 target=services[(i+1)%5]
 example,explain,src=examples[i]
 body=f'''<section class="special {k}"><div>{a('services','←  All services')}<h1>{n}</h1><p>{d}</p><a class="btn prefill" href="/contact/?service={k}">Discuss a project {arrow}</a></div><figure><img src="/{src}" alt=""></figure></section>'''
 body+=f'''<section class="scope"><div><small>Example</small><h2>{example}</h2><p>{explain}</p></div><div><h3>What’s included</h3><ul>{''.join('<li>'+x+'</li>' for x in items.split('|'))}</ul></div></section>'''
 ask,answer,linksTo=serviceAnswer(k)
 body+=block(ask,answer)+block(q,story,'<p>'+follow+'</p>')+serviceNotes(k,n)+relatedLinks(linksTo)
 page('services/'+k,n,d,body.replace('class="btn prefill" href="/contact/"',f'class="btn prefill" href="/contact/?service={k}"'))




team='<section class="teamCover"><h1>Meet the team.</h1></section><section class="people"><div><h2>Who does what<br>on your project?</h2><p>Stack Web Studio is a remote web development agency working with US and UK businesses. Our work covers design, WordPress development, custom applications and support after launch.</p></div><div>'
for t,d in [('Project lead','Your first point of contact. The lead turns our conversations into a plan, keeps track of open questions and tells you when a decision will affect timing or cost.'),('Design','We work on the words and the layout together. You’ll see a key page on a phone and a laptop early, while there’s still time to rethink the structure.'),('Development','We build the pages, editor and integrations. We’ll show you work in progress and ask you to try ordinary tasks, like adding a new colleague or changing a price.'),('Hosting & care','We check backups, domains and email delivery before the switch. After launch we can look after updates and help you decide what to improve next.')]: team+=f'<article class="reveal"><h3>{t}</h3><p>{d}</p></article>'
team+='</div></section>'+photo('media/proofs.webp','Reviewing a design together')+block('A first conversation','Bring a link to your site or show us the task that takes up too much of your day. We’ll work out what to keep, what needs changing and whether we’re the right people to help.',btn('contact','Start a project'))
page('studio','Meet the team','How we work together at Stack Web Studio.',team,True)
posts=[
 ('handover','Three checks before your website goes live','proofs','Before you announce the launch, take a few minutes to see what happens behind the scenes.',[
 ('Send a real enquiry','Fill in the form from your phone. Check the confirmation a customer sees and the message your team receives. Can you reply directly to the sender? Is all the information there?'),
 ('Make one change','Ask the developer to watch while you update a price or replace a team photo. If you have to ask where to click, add that step to the guide.'),
 ('Check an old link','Open a link from a past email or social post. If the page has moved, make sure the link takes visitors to the right place on the new site.')]),
 ('offline','What does “saved” mean offline?','lodge','A note can be safe on your phone while the rest of your team has no idea it exists.',[
 ('Name the states','We use “Queued” for a change waiting on a device and “Synced” when the server has confirmed it. Those two words tell a colleague whether a follow-up call might still be necessary.'),
 ('Try a bad connection','Turn on airplane mode, make a change, close the page and reopen it. A useful offline tool shows the unfinished work. Bring the connection back and check that the record arrives once.'),
 ('Plan for disagreement','What if someone at the office changed the same task? Decide in advance which fields can merge safely and when a person needs to choose between two edits.')]),
 ('checkout','One coffee, two grinds','coffee','A small test can tell you a lot about the way an online shop works.',[
 ('Add the second bag','Order a whole-bean coffee for yourself and the same roast ground for a friend. If the basket shows one line and a quantity of two, it may have lost a detail the person packing the order needs.'),
 ('Follow it to fulfilment','Look at the basket, the order email and the packing slip. Each should carry the grind choice. Testing the storefront alone misses two places where an order can go wrong.')])]
guides=[
('wordpress-website-cost','How much does a WordPress website cost?','proofs','Stack Web Studio quotes each WordPress project individually. The biggest cost drivers are the number of distinct layouts, the content to migrate and what the site needs to connect to.',[
('Count layouts, then pages','A practice with 30 treatment pages may only need one treatment layout. A five-page store might need product options, shipping rules, a payment provider and a connection to a warehouse. Ask for both a template count and a content count. They measure different work.'),
('Separate build and running costs','List design, development, content entry, migration and testing under the initial build. Put hosting, plugin renewals and ongoing maintenance in a second column. For US and UK quotes, check the currency, tax treatment and renewal dates before comparing totals.'),
('Compare a year of ownership','Add the initial build, any migration fees, twelve months of recurring fees and the first year of licences. Count each item once. If one quote includes editing support, ask how many changes it covers and what falls outside the agreement.'),
('Send a brief that’s easy to price','Try this example. “We have 18 service pages, three locations and a contact form. We need one editable service template, branch-specific enquiry routing and redirects for the old URLs. We’ll provide the copy.” Add your target launch window and a link to the current site.')]),
('wordpress-vs-custom','WordPress or a custom web app?','studio','Choose WordPress when publishing and editing content is the main job. Choose a custom web app when users need to complete a process with rules, permissions or data that existing tools cannot handle well.',[
('Where WordPress fits','A clinic needs a treatment directory, practitioner profiles and a booking link. WordPress can hold each fee once and reuse it across the site. Reception can update those fees without changing the page layout.'),
('When an app makes sense','Suppose booking also assigns equipment, checks a technician’s skills and stops two branches reserving the same item. First test an existing booking service. If those rules need manual work each time, compare the cost of a custom booking system with the cost of the workarounds.'),
('When to combine them','The public website can stay in WordPress while an application handles scheduling. Decide where a booking lives, who can change it and how a cancellation reaches both systems. Avoid keeping two editable copies of the same booking.'),
('A test before you commit','Give each option the same task. Ask someone to change an appointment, reassign the staff member and send confirmation. Count how many times they have to retype a detail or open a spreadsheet. Those steps tell you what a custom build would have to improve.')]),
('website-redesign-checklist','A website redesign checklist for launch','web','Before a redesign goes live, map old pages to their replacements, test the journeys that bring in enquiries and save a baseline for comparing search traffic after launch.',[
('Before design begins','Export your important landing pages and search queries from Search Console if available. Add URLs from your sitemap, advertising, email campaigns and PDFs. Mark pages that drive calls or enquiries, even if they have relatively few visits.'),
('Map URLs by intent','Keep working URLs where possible. When a page moves, redirect its old address directly to the closest equivalent with a permanent redirect. A retired service with no replacement can return a genuine 404 or 410. Sending every old URL to the homepage makes it harder for people to find what they came for.'),
('Check the release','Open the new pages on a phone and a laptop. Test the contact form, confirmation and delivery to the right address. Check canonical links, remove staging restrictions from public pages and verify that the sitemap lists only pages you want indexed.'),
('After the switch','Request a few old URLs and check their final destinations. Submit the sitemap in Search Console. Compare clicks and enquiries by landing page after a full business cycle, and check whether a drop comes from a broken route, a change in demand or a lost enquiry step.')])]
posts=guides+posts
guideLinks={
'wordpress-website-cost':[('services/wordpress','WordPress development'),('services/support','Website maintenance'),('contact','Request a quote')],
'wordpress-vs-custom':[('services/wordpress','WordPress services'),('services/software','Custom web apps'),('work/safarios','SafariOS case study')],
'website-redesign-checklist':[('services/web-design','Website redesign'),('services/hosting','Hosting and migration'),('insights/handover','Launch checks')],
'handover':[('insights/website-redesign-checklist','Redesign checklist'),('services/web-design','Website development')],
'offline':[('work/safarios','Offline work in SafariOS'),('services/software','Custom web apps')],
'checkout':[('services/web-design','Ecommerce development'),('services/support','Site maintenance')]}
journal='<section class="press"><h1>Studio journal.</h1><div>'
for slug,n,im,dek,copy in posts:
 journal+=a('insights/'+slug,f'<figure><img src="/media/{im}.webp" alt=""></figure><small>Studio notes</small><h2>{n} {arrow}</h2>')
 page('insights/'+slug,n,dek,'<article>'+intro('Stack Web Studio  /  Journal',n,dek)+photo('media/'+im+'.webp','')+''.join(block(t,p) for t,p in copy)+'</article>'+relatedLinks(guideLinks[slug]))
page('insights','Journal','Notes on development and looking after software.',journal+'</div></section>')
def form(review=False):
 fields='<label>Your name<input name="Name" required autocomplete="name" maxlength="90"></label><label>Email<input name="Email" type="email" required autocomplete="email"></label>'
 if review:fields+='''<label>Company or project<input name="Project"></label><label>Written feedback (optional)<textarea name="Feedback" rows="4" placeholder="What changed for you after the project?"></textarea></label><label class="check"><input type="checkbox" name="Publication" value="Please contact me for approval before publishing"> I’m open to sharing this publicly after I approve the final version.</label>'''
 else:fields+='''<label>What do you need?<select name="Service"><option>Help me decide</option>'''+''.join(f'<option>{s[1]}</option>' for s in services)+'''<option>SafariOS</option></select></label><label>Project details<textarea rows="4" required name="Details" maxlength="1200" placeholder="What would you like to change? Include a link, budget or deadline if you have one."></textarea></label>'''
 return f'''<form id="brief">{fields}<p class="sendNote">Review your message here, then send it from your email app.</p><button class="btn">Review email {arrow}</button><p class="status" role="status"></p></form><div id="review" hidden><h3>Your email</h3><pre></pre><p>You’ll send this from your email app. {'Download your recording and attach it there.' if review else ''}</p><a class="btn">Open email app {arrow}</a> <button id="edit">Edit</button> <button id="copy">Copy text</button></div>'''
page('contact','Contact','Start a project with Stack Web Studio.',f'''<section class="contact"><div><small>Contact</small><h1>Let’s talk.</h1><p>Planning a WordPress site, a redesign or a custom app? Send us your goals and a link to your current site. We’ll review the scope and prepare a tailored quote.</p>{email}</div><article>{form()}</article></section>''',True)
record='''<section class="voice" id="feedback"><div><small>Share feedback</small><h2>In your own words.</h2><p>What did you need help with? Was there a moment when something clicked? A minute is plenty. We’ll ask for your approval before publishing anything.</p></div><article><canvas width="800" height="120" aria-hidden="true"></canvas><div><button id="record" class="btn">Record voice note</button> <time>0:00</time></div><p id="notice" role="status">Record up to two minutes, or choose an audio file.</p><label class="pick">Choose audio<input type="file" accept="audio/*"></label><div id="take" hidden><audio controls></audio><a download>Download note ↓</a> <button id="discard">Remove</button></div></article></section>'''

page('testimonials','Testimonials','Sample reviews and a way to share feedback.',reviews()+record+f'<section class="feedback"><div><h2>Send feedback.</h2><p>Download the recording and attach it in your email app. You can also write to {email}.</p></div><article>{form(True)}</article></section>',True)
page('privacy','Privacy','Privacy information for visitors.',intro('Studio','Privacy.')+block('Email','Forms prepare an email on your device. We receive the details only when you send the message. We use them to reply and plan your project. To ask about access or deletion, email '+email+'.')+block('Voice notes','The recorder needs microphone permission. Audio stays in this tab until you remove it or leave the page. Files you download stay on your device. Only recordings you choose to attach and send reach us.')+block('Browsing','The hosting provider may process technical request logs. We use no advertising pixels.'))
def redirect(path,target):
 d=Path(path);d.mkdir(parents=True,exist_ok=True)
 (d/'index.html').write_text(f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Stack Web Studio</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=/{target}/"></head><body><a href="/{target}/">Continue to {target}</a></body></html>')
for old,new in [('impact','studio'),('latest','insights'),('insights/offline-first','insights/offline'),('insights/wordpress','services/wordpress'),('about','studio')]:redirect(old,new)
for old,new in [('services/portfolio','services/web-design'),('services/ecommerce','services/web-design'),('team','studio')]:redirect(old,new)

redirect('projects','work')
for slug in ['ecommerce-storefront','corporate-website','portfolio-site','saas-web-app','listings-platform','landing-page-funnel']:redirect('projects/'+slug,'work')
publish_files()
Path('404.html').write_text('''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Page not found | Stack Web Studio</title><meta name="robots" content="noindex"><link rel="stylesheet" href="/studio.css"></head><body><main><section class="intro"><small>Stack Web Studio / 404</small><h1>Page not found.</h1><p>The address may have changed. Find our services or start at the homepage.</p><p><a class="btn" href="/services/">Explore services</a> <a class="line" href="/">Home</a></p></section></main></body></html>''')
(Path('index.html')).replace('../index.html')
