import { renderToStaticMarkup } from 'react-dom/server';
import Header from '../src/components/Header';
import Footer from '../src/components/Footer';
import Home from '../src/pages/Home';
import OurTeam from '../src/pages/OurTeam';
import About from '../src/pages/About';
import Impact from '../src/pages/Impact';
import Contact from '../src/pages/Contact';
import Donate from '../src/pages/Donate';
import BlogContent from '../src/components/BlogContent';
import { getPublishedBlogs, type Blog } from '../src/lib/database';
import { getPageSeo, pageUrl, metadata, pagePaths } from '../src/lib/seo';

export { getPageSeo, pageUrl, metadata, pagePaths, getPublishedBlogs };

export function renderPage(page: string, posts: Blog[], article?: Blog) {
  const navigate = () => {};
  let content;
  switch (page) {
    case 'home': content = <Home onNavigate={navigate} />; break;
    case 'about': content = <About />; break;
    case 'our-team': content = <OurTeam />; break;
    case 'impact': content = <Impact />; break;
    case 'contact': content = <Contact />; break;
    case 'donate': content = <Donate />; break;
    case 'blog': content = <section className="pt-32 pb-16 max-w-4xl mx-auto px-4"><h1 className="text-4xl font-bold text-[#0047AB] mb-6">Our Stories</h1><p className="mb-8">Real stories of transformation, hope, and impact from the communities we serve</p>{posts.map(post => <article key={post.slug} className="mb-10"><h2 className="text-2xl font-bold mb-3"><a href={pageUrl('blog-post', post.slug)}>{post.title}</a></h2><p>{post.excerpt}</p><a href={pageUrl('blog-post', post.slug)}>Read Full Story</a></article>)}</section>; break;
    case 'blog-post': content = article && <article className="max-w-4xl mx-auto px-4 pt-32 pb-16"><a href="/blog/">Back to Blog</a><h1 className="text-3xl md:text-5xl font-bold text-[#0047AB] my-6">{article.title}</h1>{article.created_at && <time dateTime={article.created_at}>{new Date(article.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}</time>}{article.image_url && <img src={article.image_url} alt={article.title} className="w-full rounded-2xl my-8" />}<BlogContent content={article.content} /></article>; break;
    default: content = <section className="pt-32 pb-16 text-center"><h1>{page === 'not-found' ? 'Page Not Found' : 'Admin sign in'}</h1><a href="/">Return to Home</a></section>;
  }
  return renderToStaticMarkup(<div className="min-h-screen bg-white"><Header currentPage={page} onNavigate={navigate} /><main>{content}</main><Footer onNavigate={navigate} /></div>);
}
