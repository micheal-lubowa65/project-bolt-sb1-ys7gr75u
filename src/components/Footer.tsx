import { pageUrl } from '../lib/seo';
import { Heart, Mail, MapPin, Phone, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';

interface FooterProps {
  onNavigate: (page: string) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-gradient-to-br from-[#0047AB] via-[#003380] to-[#0047AB] text-white relative overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-20 w-64 h-64 bg-[#A855F7] rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-20 right-10 w-80 h-80 bg-purple-400 rounded-full blur-3xl animate-float-slow"></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-blue-300 rounded-full blur-3xl animate-float-reverse"></div>
      </div>

      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#A855F7] to-transparent animate-shimmer"></div>

      <div className="relative">
        <svg className="absolute top-0 left-0 w-full h-24 text-white/5" viewBox="0 0 1200 120" preserveAspectRatio="none">
          <path d="M0,0 Q300,60 600,30 T1200,0 L1200,120 L0,120 Z" fill="currentColor"/>
        </svg>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center mb-4">
              <div className="relative h-14 w-14 flex items-center justify-center">
                <div className="absolute inset-0 bg-[#A855F7] rounded-full blur-md opacity-30"></div>
                <img
                  src="/jpm_new_logo.png"
                  alt="JPM Foundation"
                  className="h-full w-full object-contain relative z-10"
                />
              </div>
              <div className="ml-3">
                <h3 className="font-bold text-lg">JPM Foundation</h3>
                <p className="text-xs text-white/80">International</p>
              </div>
            </div>
            <p className="text-sm text-gray-200 leading-relaxed">
              Empowering impoverished and marginalized communities through education, healthcare, shelter, and empowerment.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4 flex items-center gap-2">
              <div className="w-1 h-5 bg-[#A855F7] rounded-full"></div>
              Quick Links
            </h4>
            <ul className="space-y-2">
              <li>
                <a href={pageUrl('home')} onClick={(event) => { if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return; event.preventDefault(); onNavigate('home'); }} className="text-sm hover:text-[#A855F7] transition-all hover:translate-x-1 inline-block">
                  Home
                </a>
              </li>
              <li>
                <a href={pageUrl('about')} onClick={(event) => { if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return; event.preventDefault(); onNavigate('about'); }} className="text-sm hover:text-[#A855F7] transition-all hover:translate-x-1 inline-block">
                  About Us
                </a>
              </li>
              <li>
                <a href={pageUrl('impact')} onClick={(event) => { if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return; event.preventDefault(); onNavigate('impact'); }} className="text-sm hover:text-[#A855F7] transition-all hover:translate-x-1 inline-block">
                  Our Impact
                </a>
              </li>
              <li>
                <a href={pageUrl('blog')} onClick={(event) => { if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return; event.preventDefault(); onNavigate('blog'); }} className="text-sm hover:text-[#A855F7] transition-all hover:translate-x-1 inline-block">
                  Blog
                </a>
              </li>
              <li>
                <a href={pageUrl('contact')} onClick={(event) => { if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return; event.preventDefault(); onNavigate('contact'); }} className="text-sm hover:text-[#A855F7] transition-all hover:translate-x-1 inline-block">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4 flex items-center gap-2">
              <div className="w-1 h-5 bg-[#A855F7] rounded-full"></div>
              Contact Info
            </h4>
            <ul className="space-y-2">
              <li className="flex items-start gap-2 text-sm">
                <MapPin className="w-4 h-4 mt-1 flex-shrink-0" />
                <span>2nd Floor, 5 High Street
Westbury-on-Trym, Bristol, BS9 3BY.
United Kingdom</span>
               
              </li>
              <li className="flex items-center gap-2 text-sm">
                <Mail className="w-4 h-4 flex-shrink-0" />
                <span>info.jpmf@gmail.com</span>
              </li>
              <li className="flex items-center gap-2 text-sm">
                <Phone className="w-4 h-4 flex-shrink-0" />
                <span>+44 7919 314980</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4 flex items-center gap-2">
              <div className="w-1 h-5 bg-[#A855F7] rounded-full"></div>
              Follow Us
            </h4>
            <div className="flex gap-3 mb-6">
              <a href="#" className="bg-white/10 p-2 rounded-lg hover:bg-[#A855F7] transition-all transform hover:scale-110 hover:-translate-y-1">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="bg-white/10 p-2 rounded-lg hover:bg-[#A855F7] transition-all transform hover:scale-110 hover:-translate-y-1">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="bg-white/10 p-2 rounded-lg hover:bg-[#A855F7] transition-all transform hover:scale-110 hover:-translate-y-1">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="bg-white/10 p-2 rounded-lg hover:bg-[#A855F7] transition-all transform hover:scale-110 hover:-translate-y-1">
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-[#A855F7] rounded-full blur-xl opacity-30 animate-pulse"></div>
              <button
                onClick={() => onNavigate('donate')}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#A855F7] to-[#9333EA] text-white px-6 py-3 rounded-full font-semibold hover:shadow-xl hover:shadow-purple-500/50 transition-all transform hover:scale-105 relative z-10"
              >
                <Heart className="w-4 h-4" />
                Support Our Mission
              </button>
            </div>
          </div>
        </div>

        <div className="relative mt-8 pt-8">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"></div>

          <div className="flex items-center justify-center gap-8 mb-6">
            <div className="hidden md:block flex-1 h-px bg-gradient-to-r from-transparent to-white/20"></div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#A855F7]"></div>
              <div className="w-2 h-2 rounded-full bg-white/60"></div>
              <div className="w-2 h-2 rounded-full bg-[#A855F7]"></div>
            </div>
            <div className="hidden md:block flex-1 h-px bg-gradient-to-l from-transparent to-white/20"></div>
          </div>

          <div className="text-center text-sm text-gray-200">
            <p className="font-medium">© {new Date().getFullYear()} JPM Foundation International. All rights reserved.</p>
            <p className="mt-2 text-white/70">UK-registered charitable company | Founded by Ms. Cissy Odu</p>
          </div>

          <div className="flex justify-center gap-2 mt-6">
            <div className="w-16 h-1 rounded-full bg-[#A855F7]"></div>
            <div className="w-8 h-1 rounded-full bg-white/40"></div>
            <div className="w-4 h-1 rounded-full bg-white/20"></div>
          </div>
        </div>
      </div>
    </footer>
  );
}
