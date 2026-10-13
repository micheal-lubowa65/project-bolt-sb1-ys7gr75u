import { useState, useEffect } from 'react';
import { Calendar, ArrowLeft, Share2, Facebook, Twitter, Loader2 } from 'lucide-react';
import { blogPosts as staticBlogPosts } from '../data/blogPosts';
import Button from '../components/Button';
import { getBlogBySlug, Blog } from '../lib/database';
import { updateSeo } from '../lib/seo';

interface BlogPostProps {
  slug: string;
  onNavigate: (page: string) => void;
}

export default function BlogPost({ slug, onNavigate }: BlogPostProps) {
  const [post, setPost] = useState<Blog | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (post) updateSeo('blog-post', slug, post);
    else if (!loading) updateSeo('not-found');
  }, [post, slug, loading]);

  useEffect(() => {
    async function fetchPost() {
      try {
        const dbPost = await getBlogBySlug(slug);
        if (dbPost) {
          setPost(dbPost);
        } else {
          const staticPost = staticBlogPosts.find((p) => p.slug === slug);
          setPost(staticPost ? { ...staticPost, is_published: true } : null);
        }
      } catch {
        const staticPost = staticBlogPosts.find((p) => p.slug === slug);
        setPost(staticPost ? { ...staticPost, is_published: true } : null);
      } finally {
        setLoading(false);
      }
    }
    fetchPost();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#0047AB]" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-[#0047AB] mb-4">Post Not Found</h1>
          <Button onClick={() => onNavigate('blog')} variant="primary">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Blog
          </Button>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  const shareOnFacebook = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`, '_blank');
  };

  const shareOnTwitter = () => {
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(window.location.href)}`, '_blank');
  };

  const shareOnWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(post.title + ' ' + window.location.href)}`, '_blank');
  };

  const renderContent = (content: string) => {
    const lines = content.split('\n');
    return lines.map((line, index) => {
      if (line.startsWith('## ')) {
        return (
          <h2 key={index} className="text-2xl md:text-3xl font-bold text-[#0047AB] mt-8 mb-4">
            {line.replace('## ', '')}
          </h2>
        );
      } else if (line.startsWith('# ')) {
        return (
          <h1 key={index} className="text-3xl md:text-4xl font-bold text-[#0047AB] mt-8 mb-4">
            {line.replace('# ', '')}
          </h1>
        );
      } else if (line.startsWith('- ')) {
        return (
          <li key={index} className="text-gray-700 ml-6 mb-2">
            {line.replace('- ', '')}
          </li>
        );
      } else if (line.trim().startsWith('**') && line.trim().endsWith('**')) {
        return (
          <p key={index} className="text-gray-800 font-bold my-4">
            {line.replace(/\*\*/g, '')}
          </p>
        );
      } else if (line.trim() === '') {
        return <br key={index} />;
      } else {
        return (
          <p key={index} className="text-gray-700 leading-relaxed mb-4">
            {line}
          </p>
        );
      }
    });
  };

  return (
    <div className="min-h-screen pt-20">
      <article className="max-w-4xl mx-auto px-4 py-16">
        <button
          onClick={() => onNavigate('blog')}
          className="flex items-center gap-2 text-[#0047AB] hover:text-[#A855F7] mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Blog
        </button>

        <header className="mb-8">
          <div className="flex items-center gap-2 text-gray-600 mb-4">
            <Calendar className="w-4 h-4" />
            <span>{formatDate(post.created_at)}</span>
          </div>

          <h1 className="text-3xl md:text-5xl font-bold text-[#0047AB] mb-6">
            {post.title}
          </h1>

          <div className="flex flex-wrap gap-4">
            <button
              onClick={shareOnFacebook}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
            >
              <Facebook className="w-4 h-4" />
              Share
            </button>
            <button
              onClick={shareOnTwitter}
              className="flex items-center gap-2 px-4 py-2 bg-sky-500 text-white rounded-full hover:bg-sky-600 transition-colors"
            >
              <Twitter className="w-4 h-4" />
              Tweet
            </button>
            <button
              onClick={shareOnWhatsApp}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-full hover:bg-green-700 transition-colors"
            >
              <Share2 className="w-4 h-4" />
              WhatsApp
            </button>
          </div>
        </header>

        {post.image_url && (
          <div className="mb-8">
            <img
              src={post.image_url}
              alt={post.title}
              className="w-full h-auto rounded-2xl shadow-lg object-cover max-h-[500px]"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
        )}

        <div className="prose prose-lg max-w-none">
          {renderContent(post.content)}
        </div>

        <div className="mt-12 pt-8 border-t border-gray-200">
          <div className="bg-gradient-to-r from-[#A855F7] to-[#0047AB] rounded-xl p-8 text-white text-center">
            <h3 className="text-2xl font-bold mb-4">Support Our Mission</h3>
            <p className="mb-6">
              Stories like this are possible because of your generosity. Help us reach more lives and create lasting change.
            </p>
            <Button
              onClick={() => onNavigate('donate')}
              variant="outline"
              className="bg-white/10 border-white text-white hover:bg-[#A855F7] hover:text-white hover:border-[#A855F7]"
            >
              Donate Now
            </Button>
          </div>
        </div>
      </article>
    </div>
  );
}
