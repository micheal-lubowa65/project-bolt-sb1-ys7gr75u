# JPM Foundation deployment

Run `npm run typecheck`, `npm run build`, and `node scripts/verify-deployment.mjs`.
The build reads public, published blogs from the configured Supabase project and
generates HTML snapshots, metadata, structured data, and a sitemap. It fails if
that snapshot cannot be fetched. No private contact, donation or admin data is
included in the static pages.

Upload all contents of `jpmfoundation-deployment.zip` directly into `public_html`,
including `.htaccess`, `assets`, the page directories, and `404.html`. Replace
matching files. Keep Google's existing verification HTML file on the hosting.
The ZIP excludes the build-analysis report and contains no `.env` file or SQL.

The Apache routing rules serve generated pages directly and return a proper 404
for unknown pages. Newly published blog URLs can still load through the app;
rebuild and upload after publishing or editing a blog to refresh its HTML,
social preview and sitemap. Supabase remains the live source when JavaScript runs.

After upload, check the home, about, contact, and blog URLs directly, including
the impact report tables. Submit `https://jpmfoundation.com/sitemap.xml` in Google
Search Console. Indexing and ranking are controlled by Google.
