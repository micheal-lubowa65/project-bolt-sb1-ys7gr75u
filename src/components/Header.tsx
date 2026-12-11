import { pageUrl } from '../lib/seo';
import { useState } from 'react';
import { Menu, X, Heart } from 'lucide-react';

interface HeaderProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export default function Header({ currentPage, onNavigate }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navigation = [
    { name: 'Home', href: 'home' },
    { name: 'About Us', href: 'about' },
    { name: 'Our Team', href: 'our-team' },
    { name: 'Our Impact', href: 'impact' },
    { name: 'Blog', href: 'blog' },
    { name: 'Contact', href: 'contact' },
  ];

  return (
    <header className="fixed top-0 inset-x-0 w-full z-50 bg-gradient-to-r from-white/95 via-blue-50/95 to-purple-50/95 backdrop-blur-md shadow-lg border-b border-gray-200/50">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <div
            className="flex items-center cursor-pointer group min-w-0"
            onClick={() => onNavigate('home')}
          >
            <div className="relative h-16 w-16 flex-shrink-0 flex items-center justify-center group-hover:scale-105 transition-all duration-300">
              <img
                src="/jpm_new_logo.png"
                alt="JPM Foundation International"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="ml-3 min-w-0">
              <p className="text-xl font-bold text-[#0047AB] group-hover:text-[#A855F7] transition-colors duration-300 truncate">JPM Foundation</p>
              <p className="text-xs text-gray-600 font-medium">International</p>
            </div>
          </div>

          <div className="hidden md:flex items-center space-x-6">
            {navigation.map((item) => (
              <a
                href={pageUrl(item.href)}
                key={item.name}
                onClick={(event) => { if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return; event.preventDefault(); onNavigate(item.href); }}
                className={`relative text-sm font-semibold transition-all duration-300 py-2 ${
                  currentPage === item.href
                    ? 'text-[#A855F7]'
                    : 'text-gray-700 hover:text-[#0047AB]'
                }`}
              >
                {item.name}
                <span
                  className={`absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-[#0047AB] to-[#A855F7] transition-all duration-300 ${
                    currentPage === item.href ? 'w-full' : 'w-0 group-hover:w-full'
                  }`}
                />
              </a>
            ))}
            <button
              onClick={() => onNavigate('donate')}
              className="flex items-center gap-2 bg-gradient-to-r from-[#A855F7] to-[#9333EA] text-white px-6 py-2.5 rounded-full font-semibold hover:from-[#9333EA] hover:to-[#7C3AED] transition-all duration-300 transform hover:scale-105 hover:shadow-lg"
            >
              <Heart className="w-4 h-4" />
              Donate Now
            </button>
          </div>

          <button
            className="md:hidden p-2 rounded-lg hover:bg-white/50 transition-colors flex-shrink-0"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? (
              <X className="w-6 h-6 text-[#0047AB]" />
            ) : (
              <Menu className="w-6 h-6 text-[#0047AB]" />
            )}
          </button>
        </div>

        {isMenuOpen && (
          <div className="md:hidden pb-4 animate-fade-in">
            <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 shadow-lg">
              {navigation.map((item) => (
                <a
                  href={pageUrl(item.href)}
                  key={item.name}
                  onClick={(event) => {
                    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                    event.preventDefault();
                    onNavigate(item.href);
                    setIsMenuOpen(false);
                  }}
                  className={`block w-full text-left py-3 px-4 text-sm font-semibold rounded-lg transition-all duration-200 ${
                    currentPage === item.href
                      ? 'text-[#A855F7] bg-purple-50'
                      : 'text-gray-700 hover:bg-blue-50 hover:text-[#0047AB]'
                  }`}
                >
                  {item.name}
                </a>
              ))}
              <button
                onClick={() => {
                  onNavigate('donate');
                  setIsMenuOpen(false);
                }}
                className="w-full mt-3 flex items-center justify-center gap-2 bg-gradient-to-r from-[#A855F7] to-[#9333EA] text-white px-6 py-3 rounded-full font-semibold hover:from-[#9333EA] hover:to-[#7C3AED] transition-all duration-300 shadow-md"
              >
                <Heart className="w-4 h-4" />
                Donate Now
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
