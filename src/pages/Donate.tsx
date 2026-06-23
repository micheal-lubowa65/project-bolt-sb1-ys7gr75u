import { useState } from 'react';
import { Heart, Shield, CheckCircle, CreditCard, Loader2 } from 'lucide-react';
import Button from '../components/Button';
import { submitDonation } from '../lib/database';

export default function Donate() {
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState('');
  const [selectedTier, setSelectedTier] = useState<string>('');
  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [donorMessage, setDonorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const donationTiers = [
    {
      id: 'healthcare',
      title: 'Healthcare Support',
      amounts: [25, 50, 100, 250],
      impact: 'Provide medical care for families in need',
      description: 'Your donation helps fund medical supplies, prenatal care, and emergency health interventions.',
    },
    {
      id: 'education',
      title: 'Education Sponsorship',
      amounts: [30, 60, 120, 300],
      impact: 'Sponsor a child\'s education for a month',
      description: 'Cover school fees, learning materials, and mentorship programs for students.',
    },
    {
      id: 'empowerment',
      title: 'Women Empowerment',
      amounts: [40, 80, 150, 400],
      impact: 'Train women in income-generating activities',
      description: 'Support skills training, small business development, and community savings programs.',
    },
  ];

  const handleDonate = async () => {
    const amount = selectedAmount || parseFloat(customAmount);

    if (!amount || amount <= 0) {
      setSubmitError('Please select or enter a donation amount.');
      return;
    }

    if (!donorName.trim()) {
      setSubmitError('Please enter your name.');
      return;
    }

    if (!donorEmail.trim()) {
      setSubmitError('Please enter your email address.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');

    try {
      await submitDonation({
        donor_name: donorName,
        donor_email: donorEmail,
        amount,
        tier: selectedTier,
        message: donorMessage || undefined,
      });

      setSubmitSuccess(true);
      setSelectedAmount(null);
      setCustomAmount('');
      setDonorName('');
      setDonorEmail('');
      setDonorMessage('');

      setTimeout(() => setSubmitSuccess(false), 10000);
    } catch (error) {
      console.error('Donation form error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to process donation. Please try again.';
      setSubmitError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen pt-20">
      <section className="bg-gradient-to-r from-[#0047AB] to-[#A855F7] text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <Heart className="w-16 h-16 mx-auto mb-6" />
          <h1 className="text-4xl md:text-5xl font-bold mb-6">Make a Difference Today</h1>
          <p className="text-xl text-gray-100">
            Your generosity transforms lives and builds futures filled with hope, health, and dignity
          </p>
        </div>
      </section>

      <section className="py-16 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            {donationTiers.map((tier) => (
              <div
                key={tier.id}
                className={`rounded-xl p-6 cursor-pointer transition-all ${
                  selectedTier === tier.id
                    ? 'bg-[#A855F7] text-white shadow-2xl transform scale-105'
                    : 'bg-gray-50 hover:bg-gray-100'
                }`}
                onClick={() => {
                  setSelectedTier(tier.id);
                  setSelectedAmount(null);
                  setCustomAmount('');
                }}
              >
                <h3 className="text-xl font-bold mb-3">{tier.title}</h3>
                <p className={`text-sm mb-4 ${selectedTier === tier.id ? 'text-gray-100' : 'text-gray-600'}`}>
                  {tier.description}
                </p>
                <div className={`flex items-center gap-2 text-sm font-semibold ${selectedTier === tier.id ? 'text-white' : 'text-[#A855F7]'}`}>
                  <CheckCircle className="w-4 h-4" />
                  <span>{tier.impact}</span>
                </div>
              </div>
            ))}
          </div>

          {selectedTier && (
            <div className="max-w-2xl mx-auto">
              <div className="bg-gray-50 rounded-xl p-8 mb-8">
                <h3 className="text-2xl font-bold text-[#0047AB] mb-6 text-center">
                  Choose Your Donation Amount
                </h3>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  {donationTiers
                    .find((t) => t.id === selectedTier)
                    ?.amounts.map((amount) => (
                      <button
                        key={amount}
                        onClick={() => {
                          setSelectedAmount(amount);
                          setCustomAmount('');
                        }}
                        className={`p-4 rounded-lg font-bold text-lg transition-all ${
                          selectedAmount === amount
                            ? 'bg-[#A855F7] text-white shadow-lg transform scale-105'
                            : 'bg-white text-[#0047AB] border-2 border-gray-200 hover:border-[#A855F7]'
                        }`}
                      >
                        ${amount}
                      </button>
                    ))}
                </div>

                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Or enter a custom amount
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 text-lg">
                      $
                    </span>
                    <input
                      type="number"
                      min="1"
                      value={customAmount}
                      onChange={(e) => {
                        setCustomAmount(e.target.value);
                        setSelectedAmount(null);
                      }}
                      placeholder="Enter amount"
                      className="w-full pl-8 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#A855F7] focus:outline-none text-lg"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
                <div className="flex items-center gap-3 mb-6">
                  <CreditCard className="w-6 h-6 text-[#0047AB]" />
                  <h3 className="text-xl font-bold text-[#0047AB]">Your Information</h3>
                </div>

                <div className="space-y-4 mb-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      value={donorName}
                      onChange={(e) => setDonorName(e.target.value)}
                      placeholder="John Doe"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#A855F7] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={donorEmail}
                      onChange={(e) => setDonorEmail(e.target.value)}
                      placeholder="john@example.com"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#A855F7] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Message (optional)
                    </label>
                    <textarea
                      value={donorMessage}
                      onChange={(e) => setDonorMessage(e.target.value)}
                      placeholder="Share why you're donating or a message for the community..."
                      rows={3}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#A855F7] focus:outline-none resize-none"
                    />
                  </div>
                </div>

                {submitSuccess && (
                  <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg mb-4">
                    Thank you for your generous donation! Your support makes a real difference in transforming lives.
                  </div>
                )}

                {submitError && (
                  <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg mb-4">
                    {submitError}
                  </div>
                )}

                <Button
                  onClick={handleDonate}
                  variant="primary"
                  className="w-full"
                  size="lg"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  ) : (
                    <Heart className="w-5 h-5 mr-2" />
                  )}
                  {isSubmitting ? 'Processing...' : 'Complete Donation'}
                </Button>
              </div>

              <div className="grid md:grid-cols-3 gap-4 text-center">
                <div className="flex flex-col items-center gap-2">
                  <Shield className="w-8 h-8 text-[#0047AB]" />
                  <p className="text-sm font-semibold text-gray-700">Secure Payment</p>
                  <p className="text-xs text-gray-600">Your data is protected</p>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <CheckCircle className="w-8 h-8 text-[#0047AB]" />
                  <p className="text-sm font-semibold text-gray-700">100% Transparency</p>
                  <p className="text-xs text-gray-600">Track your impact</p>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <Heart className="w-8 h-8 text-[#0047AB]" />
                  <p className="text-sm font-semibold text-gray-700">Direct Impact</p>
                  <p className="text-xs text-gray-600">Every dollar counts</p>
                </div>
              </div>
            </div>
          )}

          {!selectedTier && (
            <div className="text-center text-gray-600">
              <p className="text-lg">Please select a donation category above to continue</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
