import { useState, useEffect } from 'react';
import { Heart, Target, Eye, Globe, Users, CheckCircle } from 'lucide-react';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { getAllMessagesOfHope, MessageOfHope } from '../lib/database';

export default function About() {
  const backgroundLeft = useScrollAnimation(0.2);
  const backgroundRight = useScrollAnimation(0.2);
  const missionCard = useScrollAnimation(0.2);
  const visionCard = useScrollAnimation(0.2);
  const coreValues = useScrollAnimation(0.2);
  const focusSection = useScrollAnimation(0.2);
  const operationSection = useScrollAnimation(0.2);
  const founderSection = useScrollAnimation(0.2);
  const donorsSection = useScrollAnimation(0.2);
  const beneficiariesSection = useScrollAnimation(0.2);

  const [messages, setMessages] = useState<MessageOfHope[]>([]);
  const [currentDonorIndex, setCurrentDonorIndex] = useState(0);
  const [currentBeneficiaryIndex, setCurrentBeneficiaryIndex] = useState(0);

  useEffect(() => {
    let mounted = true;
    async function loadMessages() {
      try {
        const msgs = await getAllMessagesOfHope(true);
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

  const donorMessages = messages.filter((m) => m.message_type === 'Donor');
  const beneficiaryMessages = messages.filter((m) => m.message_type === 'Beneficiary');

  useEffect(() => {
    if (donorMessages.length <= 2) return;
    const interval = setInterval(() => {
      setCurrentDonorIndex((prev) => (prev + 1) % donorMessages.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [donorMessages.length]);

  useEffect(() => {
    if (beneficiaryMessages.length <= 2) return;
    const interval = setInterval(() => {
      setCurrentBeneficiaryIndex((prev) => (prev + 1) % beneficiaryMessages.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [beneficiaryMessages.length]);

  return (
    <div className="min-h-screen pt-20">
      <section className="bg-gradient-to-r from-[#0047AB] to-[#A855F7] text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">About Us</h1>
          <p className="text-xl text-gray-100">
            Guided by love, faith, and a deep sense of purpose for humanity
          </p>
        </div>
      </section>

      <section className="py-16 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
            <div
              ref={backgroundLeft.elementRef as React.RefObject<HTMLDivElement>}
              className={`scroll-animate-left ${backgroundLeft.isVisible ? 'scroll-visible' : ''}`}
            >
              <h2 className="text-3xl font-bold text-[#0047AB] mb-6">Our Background</h2>
              <p className="text-gray-700 mb-4 leading-relaxed text-justify">
                1219824 J PHEOBE MUZEI FOUNDATION INTERNATIONAL is registered with the Charity Commission for England and Wales. Founded by Ms. Cissy Odu and named in honor of her parents, John and Phoebe Muzei, the Foundation reflects her enduring commitment to philanthropy. Born, raised, and educated in Uganda, Cissy worked as a nurse before dedicating herself to community service after relocating to the United Kingdom in the early 2000s.
              </p>
              <p className="text-gray-700 mb-4 leading-relaxed text-justify">
                The Foundation is dedicated to empowering underserved and marginalized communities across the developing world by facilitating access to quality healthcare, education and supporting community development.
              </p>
              <p className="text-gray-700 mb-4 leading-relaxed">
                Cissy's philanthropic journey began in 2007, supporting communities in her birthplace. This commitment culminated in the formal establishment of JPM Foundation International in 2007.
              </p>
              <p className="text-gray-700 leading-relaxed">
                Drawing inspiration from her humble beginnings and her parents' sacrifices, Cissy champions the belief that true success is measured by the positive impact we create in the lives of others.
              </p>
            </div>
            <div
              ref={backgroundRight.elementRef as React.RefObject<HTMLDivElement>}
              className={`bg-gradient-to-br from-[#A855F7] to-[#0047AB] rounded-2xl p-8 text-white scroll-animate-right scroll-delay-200 ${backgroundRight.isVisible ? 'scroll-visible' : ''}`}
            >
              <div className="text-center">
                <div className="relative mx-auto w-40 h-40 mb-6">
                  <img
                    src="/jpm_founder_enhanced.png"
                    alt="Ms. Cissy Odu, Founder"
                    className="w-full h-full object-cover rounded-full shadow-xl -rotate-6  "
                  />
                </div>
                <h3 className="text-2xl font-bold mb-4">Ms. Cissy Odu</h3>
                <p className="text-lg mb-4">Founder & Executive Director</p>
                <blockquote className="italic text-gray-100 border-l-4 border-white pl-4">
                  "Every individual deserves to live with dignity and a sense of purpose, regardless of any physical or social differences."
                </blockquote>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-16">
            <div
              ref={missionCard.elementRef as React.RefObject<HTMLDivElement>}
              className={`bg-blue-50 rounded-xl p-8 scroll-animate-left ${missionCard.isVisible ? 'scroll-visible' : ''}`}
            >
              <Target className="w-12 h-12 text-[#0047AB] mb-4" />
              <h3 className="text-2xl font-bold text-[#0047AB] mb-4">Our Mission</h3>
              <p className="text-gray-700 leading-relaxed">
                To empower underserved and marginalized communities in the developing world by facilitating access to quality education, healthcare, shelter, and economic development.
              </p>
            </div>
            <div
              ref={visionCard.elementRef as React.RefObject<HTMLDivElement>}
              className={`bg-purple-50 rounded-xl p-8 scroll-animate-right scroll-delay-200 ${visionCard.isVisible ? 'scroll-visible' : ''}`}
            >
              <Eye className="w-12 h-12 text-[#A855F7] mb-4" />
              <h3 className="text-2xl font-bold text-[#A855F7] mb-4">Our Vision</h3>
              <p className="text-gray-700 leading-relaxed">
                A world where every individual has equitable access to essential services and resources, thriving with dignity, and empowered to create positive impact on society.
              </p>
            </div>
          </div>

          <div
            ref={coreValues.elementRef as React.RefObject<HTMLDivElement>}
            className={`bg-gradient-to-r from-[#0047AB] to-[#A855F7] rounded-2xl p-8 text-white mb-16 scroll-animate scroll-delay-100 ${coreValues.isVisible ? 'scroll-visible' : ''}`}
          >
            <h3 className="text-2xl font-bold mb-6 text-center">Our Core Values</h3>
            <div className="grid md:grid-cols-5 gap-6">
              <div className="text-center">
                <Heart className="w-10 h-10 mx-auto mb-2" />
                <p className="font-semibold">Compassion</p>
              </div>
              <div className="text-center">
                <Users className="w-10 h-10 mx-auto mb-2" />
                <p className="font-semibold">Dignity</p>
              </div>
              <div className="text-center">
                <Globe className="w-10 h-10 mx-auto mb-2" />
                <p className="font-semibold">Cooperation</p>
              </div>
              <div className="text-center">
                <CheckCircle className="w-10 h-10 mx-auto mb-2" />
                <p className="font-semibold">Integrity</p>
              </div>
              <div className="text-center">
                <Target className="w-10 h-10 mx-auto mb-2" />
                <p className="font-semibold">Excellence</p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-start">
            <div
              ref={focusSection.elementRef as React.RefObject<HTMLDivElement>}
              className={`scroll-animate-left ${focusSection.isVisible ? 'scroll-visible' : ''}`}
            >
              <h3 className="text-2xl font-bold text-[#0047AB] mb-4">Our Focus</h3>
              <p className="text-gray-700 mb-4 leading-relaxed text-justify">
                We are dedicated to fostering equitable access to quality healthcare, education, housing, and economic empowerment for impoverished and marginalized communities in the developing world.
              </p>
              <p className="text-gray-700 leading-relaxed text-justify">
                Since 2007, our initiatives have been concentrated in Eastern Uganda. With continued support, we aim to extend our reach to other vulnerable communities across Uganda and neighboring countries—particularly Congo and South Sudan.
              </p>
            </div>
            <div
              ref={operationSection.elementRef as React.RefObject<HTMLDivElement>}
              className={`scroll-animate-right scroll-delay-200 ${operationSection.isVisible ? 'scroll-visible' : ''}`}
            >
              <h3 className="text-2xl font-bold text-[#A855F7] mb-4">Organizational Structure</h3>
              <p className="text-gray-700 mb-4 leading-relaxed text-justify">
                JPM Foundation International is governed through three institutional levels. The Board of Trustees, led by the Chief Trustee, provides strategic direction, independent oversight and accountability. Executive Management, headed by the Executive Director and comprising the Programme Director, Country Director, Secretary and Treasurer, translates the Board’s direction into plans, programmes and measurable outcomes. Community Leadership, made up of Community Representatives and Community Support Teams, ensures the communities served take part in identifying needs, shaping interventions and monitoring impact.
              </p>
              <p className="text-gray-700 leading-relaxed text-justify">
                The Executive Director reports to the Board; the Programme Director, Country Director, Secretary and Treasurer report to the Executive Director, with the Treasurer providing financial oversight reports to the Board. Each country operation is led by a Country Director, while the Programme Director provides technical oversight of programme design and delivery across the Foundation.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 px-4 bg-gradient-to-r from-[#0047AB]/25 via-[#EEF2FF] to-[#A855F7]/25">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-[#0047AB] mb-8 text-center">Founder's Inspiration</h2>
          <div
            ref={founderSection.elementRef as React.RefObject<HTMLDivElement>}
            className={`bg-white rounded-xl shadow-lg p-8 md:p-12 scroll-animate scroll-delay-100 ${founderSection.isVisible ? 'scroll-visible' : ''}`}
          >
            <blockquote className="text-lg text-gray-700 italic leading-relaxed space-y-4">
              <p>
                "Every individual deserves to live with dignity and a sense of purpose, regardless of any physical or social differences."
              </p>
              <p>
                "I am convinced that through compassion, dignity, and cooperation, we can realize a global society where every individual has equitable access to quality education, healthcare, and shelter, thriving with dignity and capacity to positively impact their communities and the world at large."
              </p>
              <p>
                "Success is primarily defined by the positive impact we create on the lives of others."
              </p>
            </blockquote>
            <footer className="mt-6 text-right">
              <p className="font-bold text-[#0047AB]">— Ms. Cissy Odu</p>
              <p className="text-gray-600">Founder & Executive Director</p>
            </footer>
          </div>
        </div>
      </section>

      {/* Two-column testimonials section */}
      <section className="py-16 px-4 bg-gradient-to-r from-[#0047AB]/25 via-[#EEF2FF] to-[#A855F7]/25">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-[#0047AB] mb-3">
              What Our Donors and Beneficiaries Say About Us
            </h2>
            <p className="text-gray-600 text-lg">Recent feedback from those we've served and supporters.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Donors Box */}
            <div
              ref={donorsSection.elementRef as React.RefObject<HTMLDivElement>}
              className={`flex flex-col scroll-animate-left ${donorsSection.isVisible ? 'scroll-visible' : ''}`}
            >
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
            <div
              ref={beneficiariesSection.elementRef as React.RefObject<HTMLDivElement>}
              className={`flex flex-col scroll-animate-right scroll-delay-200 ${beneficiariesSection.isVisible ? 'scroll-visible' : ''}`}
            >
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
    </div>
  );
}
