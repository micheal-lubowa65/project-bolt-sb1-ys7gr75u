import { Heart, TrendingDown, GraduationCap, Home, Users, Activity } from 'lucide-react';
import ImpactCounter from '../components/ImpactCounter';
import { useScrollAnimation } from '../hooks/useScrollAnimation';

export default function Impact() {
  const whySupport = useScrollAnimation(0.2);
  const challengeBox = useScrollAnimation(0.2);
  const impactGlance = useScrollAnimation(0.2);
  const maternalCard = useScrollAnimation(0.2);
  const childCard = useScrollAnimation(0.2);
  const schoolCard = useScrollAnimation(0.2);
  const womenCard = useScrollAnimation(0.2);
  const additionalImpact = useScrollAnimation(0.2);
  const commitmentSection = useScrollAnimation(0.2);

  return (
    <div className="min-h-screen pt-20">
      <section className="bg-gradient-to-r from-[#0047AB] to-[#A855F7] text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">Our Impact</h1>
          <p className="text-xl text-gray-100">
            Transforming lives and building resilient communities across Eastern Uganda
          </p>
        </div>
      </section>

      <section className="py-16 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div
            ref={whySupport.elementRef as React.RefObject<HTMLDivElement>}
            className={`text-center mb-12 scroll-animate ${whySupport.isVisible ? 'scroll-visible' : ''}`}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-[#0047AB] mb-4">
              Why Support Us
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Since establishment, JPM Foundation International has made significant strides in Eastern Uganda, particularly in Bukedi and Teso sub-regions, where poverty once defined daily life.
            </p>
          </div>

          <div
            ref={challengeBox.elementRef as React.RefObject<HTMLDivElement>}
            className={`relative bg-gradient-to-br from-slate-900 via-[#0047AB] to-slate-900 rounded-3xl p-12 mb-12 overflow-hidden scroll-animate scroll-delay-100 ${challengeBox.isVisible ? 'scroll-visible' : ''}`}
          >
            <div className="absolute inset-0 opacity-5">
              <Heart className="absolute top-8 right-8 w-40 h-40 text-white transform rotate-12" />
              <Heart className="absolute bottom-8 left-8 w-32 h-32 text-white transform -rotate-6" />
            </div>
            <div className="relative">
              <p className="text-white text-lg md:text-xl leading-relaxed text-center max-w-4xl mx-auto font-light">
                In these remote villages, young mothers and children once faced alarmingly high mortality rates. Girls were married off as early as 13, education was out of reach for most, and the elderly were left helpless in the grip of extreme poverty. Families lived in overcrowded homes without safe shelter or reliable income—trapped in a relentless cycle of hardship and despair.
              </p>
            </div>
          </div>

          <div className="text-center mb-8">
            <div className="inline-block bg-[#A855F7] text-white px-6 py-3 rounded-full font-semibold">
              Since 2007: A Beacon of Hope
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 px-4 bg-[#0047AB] text-white">
        <div className="max-w-6xl mx-auto">
          <div
            ref={impactGlance.elementRef as React.RefObject<HTMLDivElement>}
            className={`text-center mb-12 scroll-animate ${impactGlance.isVisible ? 'scroll-visible' : ''}`}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Impact at a Glance
            </h2>
            <p className="text-xl text-gray-200">
              Kamuge Village, Eastern Uganda (2023 Community Survey)
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
            <ImpactCounter end={80} label="Maternal Deaths Reduced" suffix="%" />
            <ImpactCounter end={85} label="Child Mortality Reduced" suffix="%" />
            <ImpactCounter end={90} label="School Dropout Reduced" suffix="%" />
            <ImpactCounter end={100} label="Women Empowered" suffix="+" />
          </div>
        </div>
      </section>

      <section className="py-16 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-[#0047AB] mb-12 text-center">
            Detailed Impact Statistics
          </h2>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <div
              ref={maternalCard.elementRef as React.RefObject<HTMLDivElement>}
              className={`bg-red-50 rounded-xl p-8 border-l-4 border-red-500 scroll-animate-left ${maternalCard.isVisible ? 'scroll-visible' : ''}`}
            >
              <TrendingDown className="w-12 h-12 text-red-600 mb-4" />
              <h3 className="text-2xl font-bold text-red-900 mb-4">Maternal Health</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Before (per month):</span>
                  <span className="font-bold text-red-600">5 deaths</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">After (per month):</span>
                  <span className="font-bold text-green-600">0-1 deaths</span>
                </div>
                <div className="pt-3 border-t border-red-200">
                  <span className="text-sm text-gray-600">Reduction: Up to 80%</span>
                </div>
              </div>
            </div>

            <div
              ref={childCard.elementRef as React.RefObject<HTMLDivElement>}
              className={`bg-orange-50 rounded-xl p-8 border-l-4 border-orange-500 scroll-animate-right scroll-delay-200 ${childCard.isVisible ? 'scroll-visible' : ''}`}
            >
              <Activity className="w-12 h-12 text-orange-600 mb-4" />
              <h3 className="text-2xl font-bold text-orange-900 mb-4">Child Mortality</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Before (per month):</span>
                  <span className="font-bold text-orange-600">17 cases</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">After (per month):</span>
                  <span className="font-bold text-green-600">2-3 cases</span>
                </div>
                <div className="pt-3 border-t border-orange-200">
                  <span className="text-sm text-gray-600">Reduction: 82-85%</span>
                </div>
              </div>
            </div>

            <div
              ref={schoolCard.elementRef as React.RefObject<HTMLDivElement>}
              className={`bg-blue-50 rounded-xl p-8 border-l-4 border-blue-500 scroll-animate-left ${schoolCard.isVisible ? 'scroll-visible' : ''}`}
            >
              <GraduationCap className="w-12 h-12 text-blue-600 mb-4" />
              <h3 className="text-2xl font-bold text-blue-900 mb-4">School Dropout Rates</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Before:</span>
                  <span className="font-bold text-blue-600">50%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">After:</span>
                  <span className="font-bold text-green-600">5-8.5%</span>
                </div>
                <div className="pt-3 border-t border-blue-200">
                  <span className="text-sm text-gray-600">Reduction: 83-90%</span>
                </div>
              </div>
            </div>

            <div
              ref={womenCard.elementRef as React.RefObject<HTMLDivElement>}
              className={`bg-purple-50 rounded-xl p-8 border-l-4 border-purple-500 scroll-animate-right scroll-delay-200 ${womenCard.isVisible ? 'scroll-visible' : ''}`}
            >
              <Users className="w-12 h-12 text-purple-600 mb-4" />
              <h3 className="text-2xl font-bold text-purple-900 mb-4">Women Empowered</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Trained in skills:</span>
                  <span className="font-bold text-purple-600">100+</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Savings groups:</span>
                  <span className="font-bold text-purple-600">Multiple</span>
                </div>
                <div className="pt-3 border-t border-purple-200">
                  <span className="text-sm text-gray-600">Income-generating activities established</span>
                </div>
              </div>
            </div>
          </div>

          <div
            ref={additionalImpact.elementRef as React.RefObject<HTMLDivElement>}
            className={`bg-gradient-to-r from-green-50 to-teal-50 rounded-xl p-8 scroll-animate scroll-delay-100 ${additionalImpact.isVisible ? 'scroll-visible' : ''}`}
          >
            <Home className="w-12 h-12 text-green-600 mb-4" />
            <h3 className="text-2xl font-bold text-green-900 mb-4">Additional Impact</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <Heart className="w-5 h-5 text-green-600 flex-shrink-0 mt-1" />
                <span className="text-gray-700">Dozens of families now live in safe, dignified homes with sustainable sources of income</span>
              </li>
              <li className="flex items-start gap-3">
                <Heart className="w-5 h-5 text-green-600 flex-shrink-0 mt-1" />
                <span className="text-gray-700">More students graduating from universities and vocational institutes</span>
              </li>
              <li className="flex items-start gap-3">
                <Heart className="w-5 h-5 text-green-600 flex-shrink-0 mt-1" />
                <span className="text-gray-700">Health-seeking behaviors have significantly improved</span>
              </li>
              <li className="flex items-start gap-3">
                <Heart className="w-5 h-5 text-green-600 flex-shrink-0 mt-1" />
                <span className="text-gray-700">Elderly individuals now live longer, healthier, and more dignified lives</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-[#0047AB] mb-8 text-center">
            Moving Forward: Our Commitment
          </h2>
          <div
            ref={commitmentSection.elementRef as React.RefObject<HTMLDivElement>}
            className={`bg-white rounded-xl shadow-lg p-8 scroll-animate scroll-delay-100 ${commitmentSection.isVisible ? 'scroll-visible' : ''}`}
          >
            <p className="text-gray-700 mb-6 leading-relaxed">
              Deeply rooted in Biblical principles of compassion, we continue upholding our mission to:
            </p>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <div className="bg-[#A855F7] rounded-full p-2 flex-shrink-0">
                  <Heart className="w-4 h-4 text-white" />
                </div>
                <span className="text-gray-700">Provide access to quality medical care through partnerships with health centers and hospitals</span>
              </li>
              <li className="flex items-start gap-3">
                <div className="bg-[#A855F7] rounded-full p-2 flex-shrink-0">
                  <Heart className="w-4 h-4 text-white" />
                </div>
                <span className="text-gray-700">Sponsor education and meet essential community needs</span>
              </li>
              <li className="flex items-start gap-3">
                <div className="bg-[#A855F7] rounded-full p-2 flex-shrink-0">
                  <Heart className="w-4 h-4 text-white" />
                </div>
                <span className="text-gray-700">Care for the elderly and the most vulnerable</span>
              </li>
              <li className="flex items-start gap-3">
                <div className="bg-[#A855F7] rounded-full p-2 flex-shrink-0">
                  <Heart className="w-4 h-4 text-white" />
                </div>
                <span className="text-gray-700">Deliver food, shelter, and hope</span>
              </li>
              <li className="flex items-start gap-3">
                <div className="bg-[#A855F7] rounded-full p-2 flex-shrink-0">
                  <Heart className="w-4 h-4 text-white" />
                </div>
                <span className="text-gray-700">Collaborate with like-minded organizations to multiply our impact</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="py-16 px-4 bg-gradient-to-br from-[#A855F7] to-[#9333EA] text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Your Support Empowers Transformation
          </h2>
          <p className="text-xl mb-8 text-gray-100">
            Together, we can reach more lives, bring lasting change to the communities that need it most, and build a future where every individual thrives with dignity.
          </p>
        </div>
      </section>
    </div>
  );
}
