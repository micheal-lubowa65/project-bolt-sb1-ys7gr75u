import { useState } from 'react';
import { Mail, MapPin, Phone, Send, Heart, Loader2 } from 'lucide-react';
import Button from '../components/Button';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { submitContact, submitMessageOfHope } from '../lib/database';

export default function Contact() {
  const locationCard = useScrollAnimation(0.2);
  const emailCard = useScrollAnimation(0.2);
  const phoneCard = useScrollAnimation(0.2);
  const contactFormSection = useScrollAnimation(0.2);
  const messageFormSection = useScrollAnimation(0.2);
  const donationCta = useScrollAnimation(0.2);

  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });

  const [messageForm, setMessageForm] = useState({
    name: '',
    email: '',
    message: '',
    message_type: 'Donor',
  });

  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [messageSubmitted, setMessageSubmitted] = useState(false);
  const [contactLoading, setContactLoading] = useState(false);
  const [messageLoading, setMessageLoading] = useState(false);
  const [contactError, setContactError] = useState('');
  const [messageError, setMessageError] = useState('');

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactLoading(true);
    setContactError('');

    try {
      await submitContact(contactForm);
      setContactSubmitted(true);
      setContactForm({ name: '', email: '', phone: '', subject: '', message: '' });
      setTimeout(() => setContactSubmitted(false), 5000);
    } catch (error) {
      console.error('Contact form error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to send message. Please try again.';
      setContactError(errorMessage);
    } finally {
      setContactLoading(false);
    }
  };

  const handleMessageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessageLoading(true);
    setMessageError('');

    try {
      await submitMessageOfHope({
        name: messageForm.name,
        email: messageForm.email || undefined,
        message: messageForm.message,
        message_type: messageForm.message_type,
      });
      setMessageSubmitted(true);
      setMessageForm({ name: '', email: '', message: '', message_type: 'Donor' });
      setTimeout(() => setMessageSubmitted(false), 5000);
    } catch (error) {
      console.error('Message of hope error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to send message. Please try again.';
      setMessageError(errorMessage);
    } finally {
      setMessageLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-20">
      <section className="bg-gradient-to-r from-[#0047AB] to-[#A855F7] text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">Get in Touch</h1>
          <p className="text-xl text-gray-100">
            We'd love to hear from you. Reach out to learn more about our work or get involved.
          </p>
        </div>
      </section>

      <section className="py-16 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            <div
              ref={locationCard.elementRef as React.RefObject<HTMLDivElement>}
              className={`text-center p-6 scroll-animate ${locationCard.isVisible ? 'scroll-visible' : ''}`}
            >
              <div className="bg-[#A855F7] rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <MapPin className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-bold text-[#0047AB] mb-2">Our Location</h3>
              <p className="text-gray-600">2nd Floor, 5 High Street
Westbury-on-Trym</p>
              <p className="text-gray-600">Bristol, BS9 3BY.
United Kingdom</p>
            </div>

            <div
              ref={emailCard.elementRef as React.RefObject<HTMLDivElement>}
              className={`text-center p-6 scroll-animate scroll-delay-100 ${emailCard.isVisible ? 'scroll-visible' : ''}`}
            >
              <div className="bg-[#A855F7] rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Mail className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-bold text-[#0047AB] mb-2">Email Us</h3>
              <p className="text-gray-600">info.jpmf@gmail.com</p>
             
            </div>

            <div
              ref={phoneCard.elementRef as React.RefObject<HTMLDivElement>}
              className={`text-center p-6 scroll-animate scroll-delay-200 ${phoneCard.isVisible ? 'scroll-visible' : ''}`}
            >
              <div className="bg-[#A855F7] rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Phone className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-bold text-[#0047AB] mb-2">Call Us</h3>
              <p className="text-gray-600">+44 7919 314980</p>
              <p className="text-gray-600">Mon-Fri 9am-5pm GMT</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-12 auto-rows-fr">
            <div
              ref={contactFormSection.elementRef as React.RefObject<HTMLDivElement>}
              className={`scroll-animate-left flex flex-col ${contactFormSection.isVisible ? 'scroll-visible' : ''}`}
            >
              <h2 className="text-3xl font-bold text-[#0047AB] mb-6">Contact Us</h2>
              <form onSubmit={handleContactSubmit} className="space-y-4 mt-auto">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#A855F7] focus:outline-none"
                    placeholder="John Doe"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#A855F7] focus:outline-none"
                    placeholder="john@example.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Phone Number (optional)
                  </label>
                  <input
                    type="tel"
                    value={contactForm.phone}
                    onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#A855F7] focus:outline-none"
                    placeholder="+44 XXX XXX XXX"
                  />
                  <p className="text-xs text-gray-500 mt-1">Include country code (e.g., +44 for United Kingdom)</p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Subject
                  </label>
                  <input
                    type="text"
                    required
                    value={contactForm.subject}
                    onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#A855F7] focus:outline-none"
                    placeholder="How can we help?"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Message
                  </label>
                  <textarea
                    required
                    rows={6}
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#A855F7] focus:outline-none resize-none"
                    placeholder="Tell us more..."
                  />
                </div>

                {contactSubmitted && (
                  <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg">
                    Thank you for contacting us! We'll get back to you soon.
                  </div>
                )}

                {contactError && (
                  <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
                    {contactError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={contactLoading}
                  className="w-full bg-[#0047AB] text-white font-semibold rounded-full px-6 py-3 transition-all transform hover:scale-105 hover:bg-[#003380] inline-flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {contactLoading ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4 mr-2" />
                  )}
                  {contactLoading ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </div>

            <div
              ref={messageFormSection.elementRef as React.RefObject<HTMLDivElement>}
              className={`scroll-animate-right scroll-delay-200 flex flex-col ${messageFormSection.isVisible ? 'scroll-visible' : ''}`}
            >
              <h2 className="text-3xl font-bold text-[#A855F7] mb-6">Leave a Message of Hope</h2>
              <p className="text-gray-700 mb-6 leading-relaxed flex-grow">
                Share a message of hope or support for the communities we serve. Your words of encouragement inspire us and the families we help.
              </p>

              <form onSubmit={handleMessageSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={messageForm.name}
                    onChange={(e) => setMessageForm({ ...messageForm, name: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#A855F7] focus:outline-none"
                    placeholder="Your name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Email Address (optional)
                  </label>
                  <input
                    type="email"
                    value={messageForm.email}
                    onChange={(e) => setMessageForm({ ...messageForm, email: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#A855F7] focus:outline-none"
                    placeholder="your@email.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Your Message
                  </label>
                  <textarea
                    required
                    rows={6}
                    value={messageForm.message}
                    onChange={(e) => setMessageForm({ ...messageForm, message: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#A855F7] focus:outline-none resize-none"
                    placeholder="Share your message of hope..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Message Type
                  </label>
                  <select
                    value={messageForm.message_type}
                    onChange={(e) => setMessageForm({ ...messageForm, message_type: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-[#A855F7] focus:outline-none"
                  >
                    <option value="Donor">Donor</option>
                    <option value="Beneficiary">Beneficiary</option>
                  </select>
                </div>

                {messageSubmitted && (
                  <div className="bg-purple-50 border border-purple-200 text-purple-800 px-4 py-3 rounded-lg">
                    Thank you for your beautiful message! It means the world to us and the communities we serve.
                  </div>
                )}

                {messageError && (
                  <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
                    {messageError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={messageLoading}
                  className="w-full bg-[#A855F7] text-white font-semibold rounded-full px-6 py-3 transition-all transform hover:scale-105 hover:bg-[#9333EA] inline-flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {messageLoading ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Heart className="w-4 h-4 mr-2" />
                  )}
                  {messageLoading ? 'Sharing...' : 'Share Your Message'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-4xl mx-auto">
          <div
            ref={donationCta.elementRef as React.RefObject<HTMLDivElement>}
            className={`bg-gradient-to-r from-[#0047AB] to-[#A855F7] rounded-2xl p-8 md:p-12 text-white text-center scroll-animate scroll-delay-100 ${donationCta.isVisible ? 'scroll-visible' : ''}`}
          >
            <h2 className="text-3xl font-bold mb-4">Want to Make an Immediate Impact?</h2>
            <p className="text-lg mb-6 text-gray-100">
              Your donation today can transform lives and bring hope to communities in need.
            </p>
            <Button variant="outline" size="lg" className="bg-white/10 border-white text-white hover:bg-[#A855F7] hover:text-white hover:border-[#A855F7]">
              <Heart className="w-5 h-5 mr-2" />
              Donate Now
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
