import { createServer } from 'vite';
import react from '@vitejs/plugin-react';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const server = await createServer({ configFile: false, plugins: [react()], server: { middlewareMode: true, watch: null }, appType: 'custom', logLevel: 'error' });
try {
  const { renderPage, getPageSeo, pageUrl, metadata, pagePaths, getPublishedBlogs } = await server.ssrLoadModule('/scripts/render-pages.tsx');
  const posts = await getPublishedBlogs();
  if (!Array.isArray(posts)) throw new Error('Published blog snapshot could not be loaded.');
  const template = await readFile('dist/index.html', 'utf8');
  if (!template.includes('<div id="root"></div>')) throw new Error('Run npm run build to generate a fresh Vite template before prerendering.');
  const routes = Object.keys(metadata).map(page => ({ page, path: pagePaths[page] }));
  for (const post of posts) {
    if (!post.slug || !post.content || !post.title) throw new Error('A published blog is missing its title, slug or content.');
    if (!/^[a-z0-9][a-z0-9-]*$/i.test(post.slug)) throw new Error('A published blog has a slug that is unsafe for static output.');
    routes.push({ page: 'blog-post', path: pageUrl('blog-post', post.slug), article: post });
  }
  routes.push({ page: 'login', path: '/login/' }, { page: 'admin-blog', path: '/admin-blog/' }, { page: 'not-found', path: '/404.html' });
  for (const route of routes) {
    const seo = getPageSeo(route.page, route.article?.slug, route.article);
    let html = template.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${escape(seo.title)}</title>`);
    const meta = (attr, name, value) => {
      const tag = `<meta ${attr}="${name}" content="${escape(value)}" />`;
      const pattern = new RegExp(`<meta ${attr}="${name}"[^>]*>`);
      html = pattern.test(html) ? html.replace(pattern, () => tag) : html.replace('</head>', `${tag}\n</head>`);
    };
    meta('name', 'description', seo.description);
    meta('name', 'robots', seo.noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large');
    for (const prefix of ['og','twitter']) {
      const attr = prefix === 'og' ? 'property' : 'name';
      meta(attr, `${prefix}:title`, seo.title);
      meta(attr, `${prefix}:description`, seo.description);
      meta(attr, `${prefix}:image`, seo.image);
      meta(attr, `${prefix}:image:alt`, route.article?.title || 'JPM Foundation International logo');
    }
    meta('property', 'og:url', seo.url);
    meta('property', 'og:type', route.article ? 'article' : 'website');
    html = html.replace(/<meta property="og:image:(width|height|type)"[^>]*>\s*/g, '');
    html = html.replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${escape(seo.url)}" />`);
    html = html.replace(/<script id="seo-structured-data" type="application\/ld\+json">[\s\S]*?<\/script>/, () => `<script id="seo-structured-data" type="application/ld+json">${JSON.stringify(seo.schema).replace(/</g, '\\u003c')}</script>`);
    html = html.replace('<div id="root"></div>', () => `<div id="root">${renderPage(route.page, posts, route.article)}</div>`);
    const destination = path.join('dist', route.path === '/404.html' ? '404.html' : decodeURIComponent(route.path).replace(/^\//, ''), route.path === '/404.html' ? '' : 'index.html');
    await mkdir(path.dirname(destination), { recursive: true });
    await writeFile(destination, html);
  }
  const priorityFor = (page) => ({ home: '1.0', donate: '0.9', about: '0.8', impact: '0.8', blog: '0.8', contact: '0.7' }[page] || (page === 'blog-post' ? '0.6' : '0.5'));
  const changefreqFor = (page) => ({ home: 'weekly', donate: 'monthly', blog: 'weekly', 'blog-post': 'monthly' }[page] || 'monthly');
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.filter(route => !['login','admin-blog','not-found'].includes(route.page)).map(route => `  <url><loc>https://jpmfoundation.com${escape(route.path)}</loc>${route.article?.updated_at ? `<lastmod>${escape(new Date(route.article.updated_at).toISOString())}</lastmod>` : ''}<changefreq>${changefreqFor(route.page)}</changefreq><priority>${priorityFor(route.page)}</priority></url>`).join('\n')}\n</urlset>\n`;
  await writeFile('dist/sitemap.xml', sitemap);
  await writeFile('public/sitemap.xml', sitemap);
  console.log(`Prerendered ${routes.length} pages, including ${posts.length} published blogs. Sitemap updated.`);
} finally {
  await server.close();
}
