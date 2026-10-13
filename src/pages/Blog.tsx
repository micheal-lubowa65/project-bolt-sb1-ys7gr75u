import { useState, useEffect } from 'react';
import { Calendar, Clock, ArrowRight, Loader2 } from 'lucide-react';
import { blogPosts as staticBlogPosts } from '../data/blogPosts';
import Button from '../components/Button';
import { getPublishedBlogs, Blog as BlogType } from '../lib/database';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { pageUrl } from '../lib/seo';

interface BlogProps {
  onNavigate: (page: string, slug?: string) => void;
}

function BlogCard({ post, index, onNavigate }: { post: BlogType; index: number; onNavigate: (page: string, slug?: string) => void }) {
  const animation = useScrollAnimation(0.2);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  const delayClass = index === 0 ? '' : index === 1 ? 'scroll-delay-100' : 'scroll-delay-200';

  const truncateTo50Words = (text: string) => {
    const words = text.split(' ');
    if (words.length > 50) {
      return words.slice(0, 50).join(' ') + '...';
    }
    return text;
  };

  return (
    <article
      ref={animation.elementRef as React.RefObject<HTMLElement>}
      className={`bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-shadow scroll-animate ${delayClass} ${animation.isVisible ? 'scroll-visible' : ''}`}
    >
      {post.image_url && (
        <div className="w-full h-64 overflow-hidden">
          <img
            src={post.image_url}
            alt={post.title}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              e.currentTarget.parentElement!.style.display = 'none';
            }}
          />
        </div>
      )}
      <div className="p-8">
        <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            <span>{post.created_at ? formatDate(post.created_at) : 'Date unavailable'}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            <span>5 min read</span>
          </div>
        </div>

        <h2 className="text-2xl md:text-3xl font-bold text-[#0047AB] mb-4">
          <a href={pageUrl('blog-post', post.slug)}>{post.title}</a>
        </h2>

        <p className="text-gray-700 mb-6 leading-relaxed">
          {truncateTo50Words(post.excerpt || '')}
        </p>

        <Button
          onClick={() => onNavigate('blog-post', post.slug)}
          variant="primary"
        >
          Read Full Story <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </article>
  );
}

export default function Blog({ onNavigate }: BlogProps) {
  const [blogPosts, setBlogPosts] = useState<BlogType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBlogs() {
      try {
        const blogs = await getPublishedBlogs();
        if (blogs && blogs.length > 0) {
          setBlogPosts(blogs);
        } else {
          setBlogPosts(staticBlogPosts.map(post => ({
            ...post,
            is_published: true,
          })));
        }
      } catch {
        setBlogPosts(staticBlogPosts.map(post => ({
          ...post,
          is_published: true,
        })));
      } finally {
        setLoading(false);
      }
    }
    fetchBlogs();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#0047AB]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20">
      <section className="bg-gradient-to-r from-[#0047AB] to-[#A855F7] text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">Our Stories</h1>
          <p className="text-xl text-gray-100">
            Real stories of transformation, hope, and impact from the communities we serve
          </p>
        </div>
      </section>

      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="space-y-8">
            {blogPosts.map((post, index) => (
              <BlogCard key={post.id} post={post} index={index} onNavigate={onNavigate} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
