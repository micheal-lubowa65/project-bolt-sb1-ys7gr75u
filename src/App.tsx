import { useState, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import About from './pages/About';
import Impact from './pages/Impact';
import Blog from './pages/Blog';
import BlogPost from './pages/BlogPost';
import Donate from './pages/Donate';
import Contact from './pages/Contact';
import AdminBlog from './pages/AdminBlog';
import Login from './pages/Login';
import { AuthProvider } from './contexts/AuthContext';

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [blogSlug, setBlogSlug] = useState('');

  useEffect(() => {
    const hash = window.location.hash.replace('#', '');
    if (hash === 'admin-blog') {
      setCurrentPage('admin-blog');
    }
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage]);

  const handleNavigation = (page: string, slug?: string) => {
    setCurrentPage(page);
    if (slug) {
      setBlogSlug(slug);
    }
    if (page === 'admin-blog') {
      window.location.hash = 'admin-blog';
    } else {
      window.location.hash = '';
    }
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <Home onNavigate={handleNavigation} />;
      case 'about':
        return <About />;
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
        return <Home onNavigate={handleNavigation} />;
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
