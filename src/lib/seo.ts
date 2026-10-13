export const siteUrl = 'https://jpmfoundation.com';
export const pagePaths: Record<string, string> = { home: '/', about: '/about/', impact: '/impact/', blog: '/blog/', contact: '/contact/', donate: '/donate/', login: '/login/', 'admin-blog': '/admin-blog/' };

export function pageUrl(page: string, slug?: string) {
  return page === 'blog-post' ? `/blog/${encodeURIComponent(slug || '')}/` : pagePaths[page] || '/';
}

export function readRoute() {
  if (window.location.hash === '#admin-blog') return { page: 'admin-blog', slug: '' };
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const page = Object.keys(pagePaths).find(key => (pagePaths[key].replace(/\/+$/, '') || '/') === path);
  if (page) return { page, slug: '' };
  if (path.startsWith('/blog/')) return { page: 'blog-post', slug: decodeURIComponent(path.slice(6)) };
  return { page: 'not-found', slug: '' };
}

const metadata: Record<string, [string, string]> = {
  home: ['JPM Foundation International | Healthcare, Education & Empowerment', 'Supporting underserved communities in Uganda through healthcare, education and community development. Registered charity number 1219824.'],
  about: ['About Us | JPM Foundation International', 'Learn about JPM Foundation International, founder Ms. Cissy Odu, our mission and our work empowering communities in Eastern Uganda.'],
  impact: ['Our Impact in Uganda | JPM Foundation International', 'Explore our impact in maternal health, child healthcare, education and economic empowerment across Eastern Uganda.'],
  blog: ['Impact Stories & Updates | JPM Foundation International', 'Read stories of hope, healthcare support and community transformation, plus impact reports from JPM Foundation International.'],
  contact: ['Contact Us | JPM Foundation International', 'Contact JPM Foundation International to support our work, ask questions or share a message of hope for communities in Uganda.'],
  donate: ['Donate to Support Communities in Uganda | JPM Foundation International', 'Support healthcare, education and women’s empowerment in Uganda through JPM Foundation International. Help transform lives and restore dignity.'],
};

export function updateSeo(page: string, slug?: string, article?: { title: string; excerpt?: string; image_url?: string | null }) {
  const [title, description] = article ? [`${article.title} | JPM Foundation International`, article.excerpt || 'Read an impact story from JPM Foundation International.'] : metadata[page] || ['JPM Foundation International', 'Healthcare, education and empowerment for communities in Uganda.'];
  document.title = title;
  const setMeta = (attribute: string, name: string, content: string) => {
    let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${name}"]`);
    if (!element) { element = document.createElement('meta'); element.setAttribute(attribute, name); document.head.appendChild(element); }
    element.content = content;
  };
  const url = siteUrl + pageUrl(page, slug);
  setMeta('name', 'description', description);
  setMeta('name', 'robots', ['login', 'admin-blog', 'not-found'].includes(page) ? 'noindex,follow' : 'index,follow');
  for (const prefix of ['og', 'twitter']) {
    const attr = prefix === 'og' ? 'property' : 'name';
    setMeta(attr, `${prefix}:title`, title);
    setMeta(attr, `${prefix}:description`, description);
    setMeta(attr, `${prefix}:image`, article?.image_url || `${siteUrl}/jpm_new_logo.png`);
    setMeta(attr, `${prefix}:image:alt`, article?.title || 'JPM Foundation International logo');
  }
  setMeta('property', 'og:url', url);
  setMeta('property', 'og:type', article ? 'article' : 'website');
  const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonical) canonical.href = url;
}
