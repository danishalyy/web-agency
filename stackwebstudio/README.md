# Stack Web Studio

Hostinger uses this directory as its project root. Run `npm ci` and `npm run build`, then serve `dist/` as directory indexes. There is no single-page catch-all. The Hostinger configuration in public/.htaccess handles old URLs, the preferred hostname and missing pages on Apache-compatible hosts. Static HTML fallback redirects cover hosts without rewrite rules.

Page layout is in source/studio.py and the longer copy is in source/content.py. Search metadata, structured data and sitemap generation are in source/search.py. Run `python3 -B source/studio.py` after editing these files, then commit index.html and public/ with the source. Hosting builds use the committed HTML and only require Node. Styles are in public/site.css and scripts in public/site.js and public/forms.js.

The five concept sites in public/concepts/ are written by hand. They are demos for businesses that don't exist, so each one keeps its "Concept by Stack Web Studio" label and stays out of search. The pictures of them in public/work/screens/ are screenshots of those pages. Take new ones after changing a concept, at 1440 x 900 (1800 px wide, plus a 900 px copy) and 390 x 780 (780 px wide).

Before publishing, verify that the sitemap, robots file, nested pages and the old /about and /projects addresses work. Use the search checks in source/check.py with a local Beautiful Soup installation. Never add pricing, addresses, client names, reviews or team members without confirmed business data.
