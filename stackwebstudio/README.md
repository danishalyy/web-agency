# Stack Web Studio

Hostinger is the only host. vercel.json turns Vercel deployments off. Hostinger uses this directory as its project root. Run `npm ci` and `npm run build`, then serve `dist/` as directory indexes. There is no single-page catch-all. The Hostinger configuration in public/.htaccess handles old URLs, the preferred hostname and missing pages on Apache-compatible hosts. Static HTML fallback redirects cover hosts without rewrite rules.

Page layout is in source/studio.py and the words are in source/content.py. Search metadata, structured data and sitemap generation are in source/search.py. Run `python3 -B source/studio.py` after editing these files, then commit index.html and public/ with the source. Hosting builds use the committed HTML and only require Node. Keep the static assets in public/.

## Testimonials and voice notes

Real client quotes go in source/testimonials.json. Put recordings (MP3 or M4A) in public/voices/, then run the page build. Each entry looks like this:

```json
{"approved": true, "name": "", "role": "", "quote": "", "audio": "/voices/file.mp3"}
```

`audio` is optional. The section appears on the homepage and studio page once at least one entry is approved, and is left out until then. Only add words and recordings a real client has agreed to publish.

source/preview/ holds a layout preview with labelled placeholders. To see it at /testimonials-preview/, run `PREVIEW=1 npm run build && npm run preview` on your machine. Live builds never include it.

## Artwork

The scenes in public/art/ are original 3D renders built from the three bars in the logo. source/art/ has the Blender scripts. Each service keeps its own scene and colour across the site.

## Checks

Before publishing, verify that the sitemap, robots file, nested pages and the old /about and /projects addresses work. Use the search checks in source/check.py with a local Beautiful Soup installation. Never add pricing, addresses or review markup without confirmed business data.
