import { useEffect, useState } from 'react';
import { Heart, Shield, CheckCircle, CreditCard, Loader2 } from 'lucide-react';
import Button from '../components/Button';
import { createDonationCheckout, DonationFrequency } from '../lib/database';

export default function Donate() {
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState('');
  const [selectedTier, setSelectedTier] = useState<string>('');
  const [frequency, setFrequency] = useState<DonationFrequency>('one_time');
  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [donorMessage, setDonorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitCanceled, setSubmitCanceled] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const donation = params.get('donation');
    if (donation === 'success') {
      setSubmitSuccess(true);
    } else if (donation === 'canceled') {
      setSubmitCanceled(true);
    }

    if (donation) {
      params.delete('donation');
      const next = `${window.location.pathname}${params.toString() ? `?${params}` : ''}${window.location.hash}`;
      window.history.replaceState({}, '', next);
    }
  }, []);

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
      impact: "Sponsor a child's education for a month",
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

    if (!selectedTier) {
      setSubmitError('Please select a donation category.');
      return;
    }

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
    setSubmitCanceled(false);

    try {
      const { url } = await createDonationCheckout({
        donor_name: donorName,
        donor_email: donorEmail,
        amount,
        tier: selectedTier,
        message: donorMessage || undefined,
        frequency,
      });

      window.location.href = url;
    } catch (error) {
      console.error('Donation checkout error:', error);
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to start secure checkout. Please try again.';
      setSubmitError(errorMessage);
      setIsSubmitting(false);
    }
  };

  const amountLabel = frequency === 'monthly' ? '/mo' : '';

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
                <div
                  className={`flex items-center gap-2 text-sm font-semibold ${
                    selectedTier === tier.id ? 'text-white' : 'text-[#A855F7]'
                  }`}
                >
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

                <div className="flex gap-2 p-1 bg-white rounded-lg border-2 border-gray-200 mb-6">
                  <button
                    type="button"
                    onClick={() => setFrequency('one_time')}
                    className={`flex-1 py-3 rounded-md font-semibold transition-all ${
                      frequency === 'one_time'
                        ? 'bg-[#0047AB] text-white shadow'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    One-time
                  </button>
                  <button
                    type="button"
                    onClick={() => setFrequency('monthly')}
                    className={`flex-1 py-3 rounded-md font-semibold transition-all ${
                      frequency === 'monthly'
                        ? 'bg-[#0047AB] text-white shadow'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    Monthly
                  </button>
                </div>

                {frequency === 'monthly' && (
                  <p className="text-sm text-center text-gray-600 mb-6">
                    Monthly gifts provide steady support. You’ll get invoices, receipts, and renewal reminders by
                    email. Manage or cancel anytime in the{' '}
                    <a
                      className="text-[#0047AB] underline font-semibold"
                      href="https://billing.stripe.com/p/login/eVq9ATaZkfao7WmaosdUY00"
                      target="_blank"
                      rel="noreferrer"
                    >
                      donor billing portal
                    </a>
                    .
                  </p>
                )}

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  {donationTiers
                    .find((t) => t.id === selectedTier)
                    ?.amounts.map((amount) => (
                      <button
                        key={amount}
                        type="button"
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
                        {amountLabel}
                      </button>
                    ))}
                </div>

                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Or enter a custom amount{frequency === 'monthly' ? ' per month' : ''}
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
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Your Name *</label>
                    <input
                      type="text"
                      value={donorName}
                      onChange={(e) => setDonorName(e.target.value)}
                      placeholder="John Doe"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#A855F7] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address *</label>
                    <input
                      type="email"
                      value={donorEmail}
                      onChange={(e) => setDonorEmail(e.target.value)}
                      placeholder="john@example.com"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#A855F7] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Message (optional)</label>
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
                    Thank you for your generous donation! Your payment was submitted securely through Stripe.
                    Check your email for your receipt and invoice
                    {frequency === 'monthly'
                      ? '. Monthly donors also get renewal reminders and failed-payment notices, and can manage billing here: '
                      : '.'}
                    {frequency === 'monthly' && (
                      <a
                        className="underline font-semibold"
                        href="https://billing.stripe.com/p/login/eVq9ATaZkfao7WmaosdUY00"
                        target="_blank"
                        rel="noreferrer"
                      >
                        Donor billing portal
                      </a>
                    )}
                  </div>
                )}

                {submitCanceled && (
                  <div className="bg-amber-50 border border-amber-200 text-amber-900 px-4 py-3 rounded-lg mb-4">
                    Checkout was canceled. You can update your gift and try again whenever you’re ready.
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
                  {isSubmitting
                    ? 'Redirecting to Stripe...'
                    : frequency === 'monthly'
                      ? 'Donate monthly with Stripe'
                      : 'Donate securely with Stripe'}
                </Button>
              </div>

              <div className="grid md:grid-cols-3 gap-4 text-center">
                <div className="flex flex-col items-center gap-2">
                  <Shield className="w-8 h-8 text-[#0047AB]" />
                  <p className="text-sm font-semibold text-gray-700">Secure Payment</p>
                  <p className="text-xs text-gray-600">Processed by Stripe Checkout</p>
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
