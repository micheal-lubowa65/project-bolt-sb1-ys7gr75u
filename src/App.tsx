import { useState, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import OurTeam from './pages/OurTeam';
import About from './pages/About';
import Impact from './pages/Impact';
import Blog from './pages/Blog';
import BlogPost from './pages/BlogPost';
import Donate from './pages/Donate';
import Contact from './pages/Contact';
import AdminBlog from './pages/AdminBlog';
import Login from './pages/Login';
import { AuthProvider } from './contexts/AuthContext';
import { pageUrl, readRoute, updateSeo } from './lib/seo';

function App() {
  const [currentPage, setCurrentPage] = useState(() => readRoute().page);
  const [blogSlug, setBlogSlug] = useState(() => readRoute().slug);

  useEffect(() => {
    const syncRoute = () => { const route = readRoute(); setCurrentPage(route.page); setBlogSlug(route.slug); };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => { window.removeEventListener('popstate', syncRoute); window.removeEventListener('hashchange', syncRoute); };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage]);

  useEffect(() => { updateSeo(currentPage, blogSlug); }, [currentPage, blogSlug]);

  const handleNavigation = (page: string, slug?: string) => {
    setCurrentPage(page);
    setBlogSlug(slug || '');
    window.history.pushState(null, '', pageUrl(page, slug));
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <Home onNavigate={handleNavigation} />;
      case 'about':
        return <About />;
      case 'our-team':
        return <OurTeam />;
      case 'impact':
        return <Impact />;
      case 'blog':
        return <Blog onNavigate={handleNavigation} />;
      case 'blog-post':
        return <BlogPost slug={blogSlug} onNavigate={handleNavigation} />;
      case 'donate':
        return <Donate />;
      case 'contact':
        return <Contact />;
      case 'login':
        return <Login onNavigate={handleNavigation} onLoginSuccess={() => handleNavigation('admin-blog')} />;
      case 'admin-blog':
        return <AdminBlog onNavigate={handleNavigation} />;
      default:
        return <div className="pt-32 pb-24 text-center"><h1 className="text-3xl font-bold">Page Not Found</h1><a href="/">Return to Home</a></div>;
    }
  };

  return (
    <AuthProvider>
      <div className="min-h-screen bg-white">
        <Header currentPage={currentPage} onNavigate={handleNavigation} />
        <main>{renderPage()}</main>
        <Footer onNavigate={handleNavigation} />
      </div>
    </AuthProvider>
  );
}

export default App;
