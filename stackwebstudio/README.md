# Stack Web Studio

Hostinger uses this directory as its project root. Run `npm ci` and `npm run build`, then serve `dist/` as directory indexes. There is no single-page catch-all. The Hostinger configuration in public/.htaccess handles old URLs, the preferred hostname and missing pages on Apache-compatible hosts. Static HTML fallback redirects cover hosts without rewrite rules.

Page source is in source/studio.py. Search metadata, structured data and sitemap generation are in source/search.py. Run `python3 -B source/studio.py` after editing these files, then commit index.html and public/ with the source. Hosting builds use the committed HTML and only require Node. Keep the static assets in public/.

Before publishing, verify that the sitemap, robots file, nested pages and the old /about and /projects addresses work. Use the search checks in source/check.py with a local Beautiful Soup installation. Never add pricing, addresses or review markup without confirmed business data.
