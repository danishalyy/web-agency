# Stack Web Studio

Hostinger is the only host. vercel.json turns Vercel deployments off. Hostinger uses this directory as its project root. Run `npm ci` and `npm run build`, then serve `dist/` as directory indexes. There is no single-page catch-all. The Hostinger configuration in public/.htaccess handles old URLs, the preferred hostname and missing pages on Apache-compatible hosts. Static HTML fallback redirects cover hosts without rewrite rules.

The site is a set of static pages with one stylesheet and small scripts, bundled by Vite.

- `source/studio.py` has the page layout, `source/content.py` the words, `source/search.py` the metadata, structured data and sitemap. Run `python3 -B source/studio.py` after editing them. It writes the pages to `site/` and the redirects, sitemap and robots file to `public/`. Commit all of it, because hosting builds only run Node.
- `site/src/site.css` is the design system. `main.js` runs the menu, dialogs and film. `motion.js` (GSAP and Lenis) loads only when the visitor allows motion. `forms.js` and `voice.js` load on the pages that use them.
- `site/src/stage.js` is the 3D object on the homepage (Three.js).

## Swapping the 3D object

Put a GLB file in `public/models/` and set `MODEL` at the top of `site/src/stage.js` to its path. Name its three parts `layer-1`, `layer-2` and `layer-3`, from bottom to top, each centred on its own origin. Scrolling, lighting and pointer movement keep working. Afterwards replace `public/art/stage.webp` (1920 by 1200) and `stage-tall.webp` (900 by 1950), the still pictures shown before the 3D loads or when it can't run.

## Testimonials and voice notes

Real client quotes go in source/testimonials.json. Put recordings (MP3 or M4A) in public/voices/, then run the page build. Each entry looks like this:

```json
{"approved": true, "name": "", "role": "", "quote": "", "audio": "/voices/file.mp3"}
```

`audio` is optional. The section appears on the homepage and studio page once at least one entry is approved, and is left out until then. Only add words and recordings a real client has agreed to publish.

source/preview/ holds a layout preview with labelled placeholders. To see it at /testimonials-preview/, run `PREVIEW=1 python3 -B source/studio.py`, then `PREVIEW=1 npm run build && npm run preview` on your machine. Live builds never include it.

## Pictures

The logo object appears only in the homepage opening. Every other section and page has its own picture in `public/photos/`, listed near the top of `source/studio.py`. Each one shows the thing its section talks about, such as a booking calendar, a price list being edited or a form on a phone. Screens in them carry only blocks and grey bars, never readable text. They were generated for this site in one style: slate shadows, soft daylight or blue hour, and one cobalt detail. They show ideas, not clients or client work, so never caption them as either. Each picture needs a second, smaller width (`name-960`, `name-768` or `name-640`).

The moving banners are in `public/films/`. Each film is a ten second silent loop made from the picture of the same name, which stays underneath while the film loads and for visitors who have reduced motion or data saving switched on. `reel.mp4` and `reel-tall.mp4` (phones) open the homepage. Films only download near the screen, and every banner has a pause button that stops all of them. Like the pictures, they show ideas, not client work. To change one, replace the file and keep it 1600 by 900, H.264, without sound and under about 3 MB.

## Checks

Before publishing, verify that the sitemap, robots file, nested pages and the old /about and /projects addresses work. Use the search checks in source/check.py with a local Beautiful Soup installation. Never add pricing, addresses or review markup without confirmed business data.
