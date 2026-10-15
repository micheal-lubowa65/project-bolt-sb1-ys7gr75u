import { useState, useEffect } from 'react';
import { Heart, Stethoscope, GraduationCap, Users, ArrowRight } from 'lucide-react';
import Button from '../components/Button';
import PillarCard from '../components/PillarCard';
import ImpactCounter from '../components/ImpactCounter';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { getPublishedBlogs, Blog, getAllMessagesOfHope, MessageOfHope } from '../lib/database';
import { blogPosts as staticBlogPosts } from '../data/blogPosts';

interface HomeProps {
  onNavigate: (page: string, slug?: string) => void;
}

export default function Home({ onNavigate }: HomeProps) {
  const aboutSection = useScrollAnimation(0.2);
  const aboutLeft = useScrollAnimation(0.2);
  const aboutRight = useScrollAnimation(0.2);
  const initiativesHeader = useScrollAnimation(0.2);
  const pillar1 = useScrollAnimation(0.2);
  const pillar2 = useScrollAnimation(0.2);
  const pillar3 = useScrollAnimation(0.2);
  const impactSection = useScrollAnimation(0.2);
  const impactHeader = useScrollAnimation(0.2);
  const storiesHeader = useScrollAnimation(0.2);
  const storiesCard = useScrollAnimation(0.2);
  const storiesLeft = useScrollAnimation(0.2);
  const storiesRight = useScrollAnimation(0.2);
  const storiesBottomLeft = useScrollAnimation(0.2);
  const storiesBottomRight = useScrollAnimation(0.2);
  const ctaSection = useScrollAnimation(0.2);

  const [featuredBlogs, setFeaturedBlogs] = useState<Blog[]>([]);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [messages, setMessages] = useState<MessageOfHope[]>([]);
  const [currentDonorIndex, setCurrentDonorIndex] = useState(0);
  const [currentBeneficiaryIndex, setCurrentBeneficiaryIndex] = useState(0);

  useEffect(() => {
    async function loadBlogs() {
      try {
        const blogs = await getPublishedBlogs();
        if (blogs && blogs.length > 0) {
          setFeaturedBlogs(blogs);
        } else {
          setFeaturedBlogs(
            staticBlogPosts.map((p) => ({
              id: p.id,
              title: p.title,
              slug: p.slug,
              excerpt: p.excerpt,
              content: p.content,
              image_url: p.image_url,
              is_published: true,
              created_at: p.created_at,
              updated_at: p.updated_at
            }))
          );
        }
      } catch {
        setFeaturedBlogs(
          staticBlogPosts.map((p) => ({
            id: p.id,
            title: p.title,
            slug: p.slug,
            excerpt: p.excerpt,
            content: p.content,
            image_url: p.image_url,
            is_published: true,
            created_at: p.created_at,
            updated_at: p.updated_at
          }))
        );
      }
    }
    loadBlogs();
  }, []);

  useEffect(() => {
    if (featuredBlogs.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentStoryIndex((prev) => (prev + 1) % featuredBlogs.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [featuredBlogs.length]);

  useEffect(() => {
    let mounted = true;
    async function loadMessages() {
      try {
        const msgs = await getAllMessagesOfHope(true); // only messages approved for display
        if (!mounted) return;
        if (msgs && msgs.length > 0) {
          setMessages(msgs as MessageOfHope[]);
        }
      } catch (err) {
        console.error('Failed to load messages of hope', err);
      }
    }
    loadMessages();
    return () => {
      mounted = false;
    };
  }, []);

  // Filter messages by type
  const donorMessages = messages.filter((m) => m.message_type === 'Donor');
  const beneficiaryMessages = messages.filter((m) => m.message_type === 'Beneficiary');

  // Auto-advance donor testimonials (pairs)
  useEffect(() => {
    if (donorMessages.length <= 2) return;
    const interval = setInterval(() => {
      setCurrentDonorIndex((prev) => (prev + 1) % donorMessages.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [donorMessages.length]);

  // Auto-advance beneficiary testimonials (pairs)
  useEffect(() => {
    if (beneficiaryMessages.length <= 2) return;
    const interval = setInterval(() => {
      setCurrentBeneficiaryIndex((prev) => (prev + 1) % beneficiaryMessages.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [beneficiaryMessages.length]);

  // Helper function to limit text to 50 words
  const truncateTo50Words = (text: string) => {
    const words = text.split(' ');
    if (words.length > 50) {
      return words.slice(0, 50).join(' ') + '...';
    }
    return text;
  };

  const currentStory = featuredBlogs[currentStoryIndex];

  return (
    <div className="min-h-screen">
      <section className="relative text-white pt-32 pb-24 px-4 overflow-hidden min-h-[600px] flex items-center">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/90 via-[#0047AB]/80 to-slate-900/90 z-10"></div>

        <div
          className="absolute inset-0 bg-cover bg-center z-0"
          style={{
            backgroundImage: 'url(/5-jpm_main_image.jpg)',
            filter: 'grayscale(20%)'
          }}
        ></div>

        <div className="max-w-6xl mx-auto relative z-20">
          <div className="text-center animate-fade-in">
            <h1 className="text-5xl md:text-7xl font-bold mb-8 leading-tight tracking-tight">
              Transforming Lives
              <span className="block mt-2 pb-3 bg-gradient-to-r from-blue-200 to-cyan-200 bg-clip-text text-transparent">
                Restoring Dignity
              </span>
            </h1>
            <p className="text-xl md:text-2xl mb-10 text-gray-200 max-w-2xl mx-auto font-light leading-relaxed">
              Healthcare, education, and empowerment for marginalized communities in Uganda.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button onClick={() => onNavigate('donate')} variant="primary" size="lg" className="!shadow-2xl">
                <Heart className="w-5 h-5 mr-2" />
                Donate Now
              </Button>
              <Button onClick={() => onNavigate('impact')} variant="outline" size="lg" className="!bg-white/10 !border-white/50 !text-white hover:!bg-white hover:!text-[#0047AB] backdrop-blur-sm">
                See Our Impact
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section ref={aboutSection.elementRef as React.RefObject<HTMLElement>} className="py-16 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div
              ref={aboutLeft.elementRef as React.RefObject<HTMLDivElement>}
              className={`scroll-animate-left ${aboutLeft.isVisible ? 'scroll-visible' : ''}`}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-[#0047AB] mb-6">
                About JPM Foundation International
              </h2>
              <p className="text-gray-700 mb-4 leading-relaxed text-justify">
                1219824 J PHEOBE MUZEI FOUNDATION INTERNATIONAL is registered with the Charity Commission for England and Wales. Founded by Ms. Cissy Odu and named in honor of her parents, John and Phoebe Muzei, the Foundation reflects her enduring commitment to philanthropy. Born, raised, and educated in Uganda, Cissy worked as a nurse before dedicating herself to community service after relocating to the United Kingdom in the early 2000s.
              </p>
              <p className="text-gray-700 mb-4 leading-relaxed text-justify">
                The Foundation is dedicated to empowering underserved and marginalized communities across the developing world by facilitating access to quality healthcare, education and supporting community development.
              </p>
              <p className="text-gray-700 mb-6 leading-relaxed">
                Since 2007, we've been a beacon of hope in Eastern Uganda, guided by love, faith, and a deep sense of purpose for humanity. Our work is rooted in the belief that every individual deserves to live with dignity and a sense of purpose.
              </p>
              <blockquote className="border-l-4 border-[#A855F7] pl-4 italic text-gray-600 mb-6">
                "Success is primarily defined by the positive impact we create on the lives of others."
                <footer className="text-sm font-semibold text-[#0047AB] mt-2">— Ms. Cissy Odu, Founder</footer>
              </blockquote>
              <Button onClick={() => onNavigate('about')} variant="secondary">
                Read Full Story <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
            <div
              ref={aboutRight.elementRef as React.RefObject<HTMLDivElement>}
              className={`relative scroll-animate-right scroll-delay-200 ${aboutRight.isVisible ? 'scroll-visible' : ''}`}
            >
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-[#0047AB] to-[#A855F7] rounded-2xl transform rotate-3 opacity-20"></div>

                <div className="relative bg-white rounded-2xl shadow-2xl overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-br from-[#0047AB] to-[#A855F7]"></div>

                  <div className="relative p-8 pt-16">
                    <div className="relative mx-auto w-64 h-64 mb-6">
                      <div className="absolute inset-0 bg-gradient-to-br from-[#A855F7] to-[#0047AB] rounded-full transform scale-105 opacity-20 blur-xl"></div>
                      <img
                        src="/jpm_founder_enhanced.png"
                        alt="Ms. Cissy Odu, Founder"
                        className="relative w-full h-full object-cover rounded-full shadow-xl -rotate-6"
                      />
                      <div className="absolute -bottom-2 -right-2 bg-gradient-to-br from-[#0047AB] to-[#A855F7] rounded-full p-3 shadow-lg">
                        <Heart className="w-6 h-6 text-white" />
                      </div>
                    </div>

                    <div className="text-center">
                      <h3 className="text-2xl font-bold text-[#0047AB] mb-2">Ms. Cissy Odu</h3>
                      <p className="text-lg text-[#A855F7] font-semibold mb-4">Founder & Visionary</p>
                      <div className="pt-4 border-t-2 border-gray-100">
                        <p className="text-sm font-semibold text-gray-700 tracking-wide">
                          Compassion • Dignity • Cooperation
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div
            ref={initiativesHeader.elementRef as React.RefObject<HTMLDivElement>}
            className={`text-center mb-12 scroll-animate ${initiativesHeader.isVisible ? 'scroll-visible' : ''}`}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-[#0047AB] mb-4">
              Our Core Initiatives
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Three pillars of transformation changing lives across Eastern Uganda
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 items-stretch">
            <div
              ref={pillar1.elementRef as React.RefObject<HTMLDivElement>}
              className={`scroll-animate scroll-delay-100 ${pillar1.isVisible ? 'scroll-visible' : ''}`}
            >
              <PillarCard
                icon={<Stethoscope className="w-16 h-16" />}
                title="JPMedicare"
                description="Providing access to quality healthcare and restoring dignity where it's needed most. We bridge critical healthcare gaps by facilitating access to medical services, promoting early diagnosis, and supporting maternal and child health."
                impact={[
                  'Childhood mortality reduced from 17 to 2-3 cases/month',
                  'Maternal deaths dropped from 5 to 0-1/month',
                  'Noticeable improvements in health-seeking behavior'
                ]}
                onDonate={() => onNavigate('donate')}
                buttonText="Save Lives Now"
                backgroundImage="/1-jpmedicare-image.png"
              />
            </div>

            <div
              ref={pillar2.elementRef as React.RefObject<HTMLDivElement>}
              className={`scroll-animate scroll-delay-200 ${pillar2.isVisible ? 'scroll-visible' : ''}`}
            >
              <PillarCard
                icon={<GraduationCap className="w-16 h-16" />}
                title="JPMEducation Grants"
                description="Breaking barriers that keep children out of school. We provide access to primary, secondary, vocational, and university education—ensuring every student has the chance to thrive and transform their communities."
                impact={[
                  'School dropout rates fell from 50% to just 5%',
                  'Dozens of graduates now serving as doctors and educators',
                  'Significant progress in girl-child education'
                ]}
                onDonate={() => onNavigate('donate')}
                buttonText="Empower a Dream"
                backgroundImage="/2-jpmscholarship.jpeg"
                backgroundPosition="center 35%"
              />
            </div>

            <div
              ref={pillar3.elementRef as React.RefObject<HTMLDivElement>}
              className={`scroll-animate scroll-delay-300 ${pillar3.isVisible ? 'scroll-visible' : ''}`}
            >
              <PillarCard
                icon={<Users className="w-16 h-16" />}
                title="JPMpowerment"
                description="Uplifting families with the tools, skills, and resources to break free from economic hardship. We invest in skills training, enterprise development, and housing support to build resilient communities."
                impact={[
                  'Over 100 women trained in income-generating activities',
                  'Dozens of families supported with safe housing',
                  'Established community savings groups for vulnerable households'
                ]}
                onDonate={() => onNavigate('donate')}
                buttonText="Invest in Change"
                backgroundImage="/3-jpmempowerment.jpeg"
              />
            </div>
          </div>
        </div>
      </section>

      <section ref={impactSection.elementRef as React.RefObject<HTMLElement>} className="py-16 px-4 bg-[#0047AB] text-white">
        <div className="max-w-6xl mx-auto">
          <div
            ref={impactHeader.elementRef as React.RefObject<HTMLDivElement>}
            className={`text-center mb-12 scroll-animate ${impactHeader.isVisible ? 'scroll-visible' : ''}`}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Our Impact at a Glance
            </h2>
            <p className="text-xl text-gray-200">
              Kamuge Village, Eastern Uganda (2023 Survey)
            </p>
          </div>

          <div className={`grid grid-cols-2 md:grid-cols-4 gap-8 scroll-animate scroll-delay-200 ${impactSection.isVisible ? 'scroll-visible' : ''}`}>
            <ImpactCounter end={80} label="Maternal Deaths Reduced" suffix="%" />
            <ImpactCounter end={85} label="Child Mortality Reduced" suffix="%" />
            <ImpactCounter end={90} label="School Dropout Reduced" suffix="%" />
            <ImpactCounter end={100} label="Women Empowered" suffix="+" />
          </div>
        </div>
      </section>

      <section ref={storiesCard.elementRef as React.RefObject<HTMLElement>} className="py-16 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div
            ref={storiesHeader.elementRef as React.RefObject<HTMLDivElement>}
            className={`text-center mb-12 scroll-animate ${storiesHeader.isVisible ? 'scroll-visible' : ''}`}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-[#0047AB] mb-4">
              Impact Stories
            </h2>
            <p className="text-xl text-gray-600">
              Real lives transformed by your generosity
            </p>
          </div>

          <div className="relative rounded-2xl shadow-2xl overflow-hidden mb-8 bg-gradient-to-br from-slate-900 to-[#0047AB]">
            <div className="absolute inset-0 opacity-10">
              <Heart className="absolute top-8 right-8 w-64 h-64 text-white transform rotate-12" />
              <Heart className="absolute bottom-12 left-12 w-48 h-48 text-white transform -rotate-6" />
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96">
                <Stethoscope className="w-full h-full text-white opacity-30" />
              </div>
            </div>

            <div className="relative grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8 p-6 md:p-12 h-[880px] md:h-[520px]">
              <div
                ref={storiesLeft.elementRef as React.RefObject<HTMLDivElement>}
                className={`flex items-center justify-center scroll-animate-left scroll-delay-100 w-full ${storiesLeft.isVisible ? 'scroll-visible' : ''}`}
              >
                <div
                  key={currentStory?.id ?? currentStoryIndex}
                  className="text-center text-white w-full max-w-md mx-auto animate-fade-in"
                >
                  <div className="rounded-2xl w-full h-[240px] md:h-[360px] overflow-hidden flex-shrink-0">
                    {currentStory?.image_url ? (
                      <img
                        key={currentStory.id}
                        src={currentStory.image_url}
                        alt={currentStory.title}
                        className="w-full h-full object-cover rounded-xl"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gray-600">
                        <Heart className="w-24 h-24" />
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div
                ref={storiesRight.elementRef as React.RefObject<HTMLDivElement>}
                className={`flex flex-col justify-start text-white scroll-animate-right scroll-delay-200 ${storiesRight.isVisible ? 'scroll-visible' : ''}`}
              >
                <div
                  key={currentStory?.id ?? currentStoryIndex}
                  className="animate-fade-in h-full flex flex-col justify-between"
                >
                  <div>
                    <h3 className="text-2xl font-bold mb-6">
                      {currentStory?.title ?? 'Your Support Saves Lives'}
                    </h3>
                    <p className="text-gray-200 mb-4 leading-relaxed text-lg">
                      {truncateTo50Words(currentStory?.excerpt ?? '')}
                    </p>
                  </div>
                  <Button
                    onClick={() =>
                      currentStory ? onNavigate('blog-post', currentStory.slug) : onNavigate('blog')
                    }
                    variant="outline"
                    className="!bg-white/10 !border-white !text-white hover:!bg-white hover:!text-[#0047AB] w-fit"
                  >
                    Read Full Story <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div
              ref={storiesBottomLeft.elementRef as React.RefObject<HTMLDivElement>}
              className={`bg-white rounded-xl shadow-lg p-6 border-2 border-gray-100 hover:border-[#0047AB] transition-all duration-300 hover:shadow-xl scroll-animate-left scroll-delay-100 ${storiesBottomLeft.isVisible ? 'scroll-visible' : ''}`}
            >
              <div className="flex items-start gap-4">
                <div className="bg-gradient-to-br from-[#0047AB] to-[#003380] rounded-lg p-4 flex-shrink-0">
                  <Heart className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h4 className="font-bold text-lg text-[#0047AB] mb-2">Impact Report 2025</h4>
                  <p className="text-gray-600 text-sm mb-3">
                    Discover how your support created lasting change across healthcare, education, and empowerment in Eastern Uganda from February to October 2025.
                  </p>
                  <button
                    onClick={() => onNavigate('blog')}
                    className="text-[#A855F7] font-semibold text-sm hover:underline flex items-center gap-1"
                  >
                    Read Report <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div
              ref={storiesBottomRight.elementRef as React.RefObject<HTMLDivElement>}
              className={`bg-gradient-to-br from-[#0047AB] to-[#A855F7] rounded-xl shadow-lg p-6 text-white hover:shadow-xl transition-all duration-300 transform hover:scale-105 scroll-animate-right scroll-delay-200 ${storiesBottomRight.isVisible ? 'scroll-visible' : ''}`}
            >
              <h4 className="font-bold text-lg mb-3">More Stories Coming Soon</h4>
              <p className="text-white/90 text-sm mb-4">
                Every day, your support creates new stories of hope and transformation. Stay connected to see more lives changed.
              </p>
              <button
                onClick={() => onNavigate('blog')}
                className="bg-white text-[#0047AB] px-4 py-2 rounded-lg font-semibold text-sm hover:bg-gray-100 transition-colors flex items-center gap-2"
              >
                View All Stories <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="text-center">
            <Button onClick={() => onNavigate('blog')} variant="primary" size="lg">
              Explore All Stories & Updates
            </Button>
          </div>
        </div>
      </section>

      {/* Two-column testimonials section */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-[#0047AB] mb-3">
              What Our Donors and Beneficiaries Say About Us
            </h2>
            <p className="text-gray-600 text-lg">Recent feedback from those we've served and supporters.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 auto-rows-fr">
            {/* Donors Box */}
            <div className="flex flex-col">
              <div className="text-center mb-6">
                <h3 className="text-xl font-bold text-[#0047AB] mb-2">Donors</h3>
                <p className="text-sm text-gray-600">Support from generous hearts</p>
              </div>

              {donorMessages.length === 0 ? (
                <div className="bg-white rounded-xl shadow-lg p-8 flex items-center justify-center border-2 border-[#0047AB]/30">
                  <p className="text-gray-500 text-center">No donor testimonials yet.</p>
                </div>
              ) : (
                <div className="bg-white rounded-xl shadow-lg p-8 flex flex-col space-y-6 border-2 border-[#0047AB]/30 flex-1">
                  {donorMessages.slice(currentDonorIndex, currentDonorIndex + 2).map((msg) => (
                    <div key={msg.id} className="testimonial-card testimonial-slide border-l-4 border-[#0047AB] pl-4">
                      <p className="text-gray-800 text-sm mb-3 leading-relaxed line-clamp-6">
                        "{msg.message}"
                      </p>
                      <p className="text-xs font-semibold text-[#0047AB] truncate">— {msg.name}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Beneficiaries Box */}
            <div className="flex flex-col">
              <div className="text-center mb-6">
                <h3 className="text-xl font-bold text-[#A855F7] mb-2">Beneficiaries</h3>
                <p className="text-sm text-gray-600">Stories of transformation</p>
              </div>

              {beneficiaryMessages.length === 0 ? (
                <div className="bg-gradient-to-br from-[#0047AB]/5 to-[#A855F7]/5 rounded-xl shadow-lg p-8 flex items-center justify-center border-2 border-[#A855F7]/20">
                  <p className="text-gray-500 text-center">No beneficiary testimonials yet.</p>
                </div>
              ) : (
                <div className="bg-gradient-to-br from-[#0047AB]/5 to-[#A855F7]/5 rounded-xl shadow-lg p-8 flex flex-col space-y-6 border-2 border-[#A855F7]/20 flex-1">
                  {beneficiaryMessages.slice(currentBeneficiaryIndex, currentBeneficiaryIndex + 2).map((msg) => (
                    <div key={msg.id} className="testimonial-card testimonial-slide border-l-4 border-[#A855F7] pl-4">
                      <p className="text-gray-800 text-sm mb-3 leading-relaxed line-clamp-6">
                        "{msg.message}"
                      </p>
                      <p className="text-xs font-semibold text-[#A855F7] truncate">— {msg.name}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section ref={ctaSection.elementRef as React.RefObject<HTMLElement>} className="py-16 px-4 bg-gradient-to-br from-[#A855F7] to-[#9333EA] text-white">
        <div className={`max-w-4xl mx-auto text-center scroll-animate ${ctaSection.isVisible ? 'scroll-visible' : ''}`}>
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Be the Reason Someone Dares to Hope Again
          </h2>
          <p className="text-xl mb-8 text-gray-100">
            Your support empowers us to continue transforming lives and building futures filled with dignity and opportunity.
          </p>
          <Button onClick={() => onNavigate('donate')} variant="outline" size="lg" className="bg-white/10 border-white text-white hover:!bg-white hover:!text-[#0047AB]">
            <Heart className="w-5 h-5 mr-2" />
            Make a Difference Today
          </Button>
        </div>
      </section>
    </div>
  );
}
