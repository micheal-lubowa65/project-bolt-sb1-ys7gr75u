export const siteUrl = 'https://jpmfoundation.com';
export const pagePaths: Record<string, string> = { home: '/', about: '/about/', 'our-team': '/our-team/', impact: '/impact/', blog: '/blog/', contact: '/contact/', donate: '/donate/', login: '/login/', 'admin-blog': '/admin-blog/' };

export function pageUrl(page: string, slug?: string) {
  return page === 'blog-post' ? `/blog/${encodeURIComponent(slug || '')}/` : pagePaths[page] || '/';
}

export function readRoute() {
  if (window.location.hash === '#admin-blog') return { page: 'admin-blog', slug: '' };
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const page = Object.keys(pagePaths).find(key => (pagePaths[key].replace(/\/+$/, '') || '/') === path);
  if (page) return { page, slug: '' };
  if (path.startsWith('/blog/')) {
    try { return { page: 'blog-post', slug: decodeURIComponent(path.slice(6)) }; }
    catch { return { page: 'not-found', slug: '' }; }
  }
  return { page: 'not-found', slug: '' };
}

export const metadata: Record<string, [string, string]> = {
  home: ['JPM Foundation International | Healthcare, Education & Empowerment', 'Supporting underserved communities in Uganda through healthcare, education and community development. Registered charity number 1219824.'],
  about: ['About Us | JPM Foundation International', 'Learn about JPM Foundation International, founder Ms. Cissy Odu, our mission and our work empowering communities in Eastern Uganda.'],
  'our-team': ['Our Team | JPM Foundation International', 'Meet the trustees, executive management and community leadership of JPM Foundation International.'],
  impact: ['Our Impact in Uganda | JPM Foundation International', 'Explore our impact in maternal health, child healthcare, education and economic empowerment across Eastern Uganda.'],
  blog: ['Impact Stories & Updates | JPM Foundation International', 'Read stories of hope, healthcare support and community transformation, plus impact reports from JPM Foundation International.'],
  contact: ['Contact Us | JPM Foundation International', 'Contact JPM Foundation International to support our work, ask questions or share a message of hope for communities in Uganda.'],
  donate: ['Donate Securely | JPM Foundation International', 'Make a one-time or monthly donation to JPM Foundation International. Secure Stripe checkout supporting healthcare, education and women’s empowerment in Uganda.'],
};

export interface SeoArticle {
  title: string;
  excerpt?: string;
  image_url?: string | null;
  created_at?: string;
  updated_at?: string;
}

export const organization = {
  '@type': 'NGO', '@id': `${siteUrl}/#organization`,
  name: 'JPM Foundation International', legalName: 'J PHEOBE MUZEI FOUNDATION INTERNATIONAL',
  url: `${siteUrl}/`, logo: `${siteUrl}/jpm_new_logo.png`,
  description: 'Healthcare, education and community development for underserved communities in Uganda.',
  identifier: { '@type': 'PropertyValue', propertyID: 'Charity Commission for England and Wales', value: '1219824' },
  founder: { '@type': 'Person', name: 'Cissy Odu' },
  email: 'info.jpmf@gmail.com', telephone: '+44 7919 314980',
  areaServed: { '@type': 'Country', name: 'Uganda' },
  knowsAbout: ['Healthcare', 'Education', 'Women empowerment', 'Community development', 'Uganda'],
  potentialAction: {
    '@type': 'DonateAction',
    name: 'Donate to JPM Foundation International',
    target: `${siteUrl}/donate/`,
  },
};

export function getPageSeo(page: string, slug?: string, article?: SeoArticle) {
  const [title, rawDescription] = article ? [`${article.title} | JPM Foundation International`, article.excerpt || 'Read an impact story from JPM Foundation International.'] : metadata[page] || ['JPM Foundation International', 'Healthcare, education and empowerment for communities in Uganda.'];
  const plainDescription = rawDescription.replace(/[*_#`]/g, '').replace(/\s+/g, ' ').trim();
  const description = plainDescription.length > 170 ? `${plainDescription.slice(0, 167).replace(/\s+\S*$/, '')}…` : plainDescription;
  const path = page === 'not-found' ? '/404.html' : pageUrl(page, slug);
  const url = `${siteUrl}${path}`;
  const image = new URL(article?.image_url || '/jpm_new_logo.png', siteUrl).href;
  const noindex = ['login', 'admin-blog', 'not-found'].includes(page);
  const label = article?.title || title.split(' | ')[0];
  const breadcrumbs = [ { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` } ];
  if (article) breadcrumbs.push({ '@type': 'ListItem', position: 2, name: 'Blog', item: `${siteUrl}/blog/` });
  if (page !== 'home') breadcrumbs.push({ '@type': 'ListItem', position: breadcrumbs.length + 1, name: label, item: url });
  const graph: object[] = [organization,
    { '@type': 'WebSite', '@id': `${siteUrl}/#website`, name: 'JPM Foundation International', url: `${siteUrl}/`, publisher: { '@id': organization['@id'] } },
    { '@type': page === 'about' ? 'AboutPage' : page === 'contact' ? 'ContactPage' : 'WebPage', '@id': `${url}#webpage`, url, name: title, description, about: { '@id': organization['@id'] }, isPartOf: { '@id': `${siteUrl}/#website` } },
  ];
  if (page !== 'home' && !noindex) graph.push({ '@type': 'BreadcrumbList', itemListElement: breadcrumbs });
  if (article) graph.push({ '@type': 'BlogPosting', '@id': `${url}#article`, headline: article.title, description, image,
    mainEntityOfPage: url, author: { '@id': organization['@id'] }, publisher: { '@id': organization['@id'] },
    ...(article.created_at ? { datePublished: article.created_at } : {}),
    ...(article.updated_at ? { dateModified: article.updated_at } : {}),
  });
  return { title, description, url, image, noindex, schema: { '@context': 'https://schema.org', '@graph': graph } };
}

export function updateSeo(page: string, slug?: string, article?: SeoArticle) {
  const { title, description, url, image, noindex, schema } = getPageSeo(page, slug, article);
  document.title = title;
  const setMeta = (attribute: string, name: string, content: string) => {
    let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${name}"]`);
    if (!element) { element = document.createElement('meta'); element.setAttribute(attribute, name); document.head.appendChild(element); }
    element.content = content;
  };
  setMeta('name', 'description', description);
  setMeta('name', 'robots', noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1');
  setMeta('name', 'theme-color', '#0047AB');
  setMeta('name', 'author', 'JPM Foundation International');
  for (const prefix of ['og', 'twitter']) {
    const attr = prefix === 'og' ? 'property' : 'name';
    setMeta(attr, `${prefix}:title`, title);
    setMeta(attr, `${prefix}:description`, description);
    setMeta(attr, `${prefix}:image`, image);
    setMeta(attr, `${prefix}:image:alt`, article?.title || 'JPM Foundation International logo');
  }
  setMeta('property', 'og:url', url);
  setMeta('property', 'og:type', article ? 'article' : 'website');
  setMeta('property', 'og:locale', 'en_GB');
  setMeta('property', 'og:site_name', 'JPM Foundation International');
  setMeta('name', 'twitter:card', 'summary_large_image');
  const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonical) canonical.href = url;
  for (const name of ['og:image:width', 'og:image:height', 'og:image:type']) document.head.querySelector(`meta[property="${name}"]`)?.remove();
  let structuredData = document.head.querySelector<HTMLScriptElement>('#seo-structured-data');
  if (!structuredData) { structuredData = document.createElement('script'); structuredData.id = 'seo-structured-data'; structuredData.type = 'application/ld+json'; document.head.appendChild(structuredData); }
  structuredData.textContent = JSON.stringify(schema);
}
