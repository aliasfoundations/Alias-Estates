import React, { useState } from 'react';
import { CheckCircle2, Send, Loader2 } from 'lucide-react';
import { InstagramIcon } from './BrandIcons';
import { submitToGoogleForm } from '../lib/googleFormSubmit';

export default function ConnectSection() {
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    phone: '',
    city: '',
    handle: '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      await submitToGoogleForm(formState);
      setSubmitted(true);
    } catch (err) {
      console.error('Google Form submission error:', err);
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="connect" className="relative py-14 md:py-28 bg-white overflow-hidden">
      <div className="max-w-3xl mx-auto px-4">
        {/* Section Heading */}
        <div className="text-center mb-10 md:mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-neutral-200 text-[14px] leading-[1.4] font-semibold text-neutral-700 mb-5 shadow-xs">
            <span>Connect with us</span>
          </div>

          <h2 className="text-[28px] md:text-[32px] lg:text-[40px] font-bold tracking-tight text-neutral-900 leading-[1.3] mb-3 sm:mb-4">
            Ready to put your content on{' '}
            <span className="font-playfair italic font-bold text-[#FF184C]">autopilot</span>?
          </h2>

          <p className="text-[16px] md:text-[16px] lg:text-[18px] text-neutral-600 leading-[1.6] font-normal max-w-xl mx-auto">
            Tell us about your market and goals—our team will get back to you within 2 business hours.
          </p>
        </div>

        {/* Connect With Us Form Card */}
        <div className="rounded-3xl bg-white border border-neutral-200/90 p-7 sm:p-10 shadow-[0_15px_45px_rgba(0,0,0,0.05)] text-left">
          {submitted ? (
            <div className="py-8 text-center max-w-md mx-auto">
              <div className="w-14 h-14 rounded-2xl bg-rose-50 text-[#FF184C] flex items-center justify-center mx-auto mb-5">
                <CheckCircle2 size={28} />
              </div>
              <h3 className="text-[24px] font-bold text-neutral-900 mb-2">
                We got your message, {formState.name.split(' ')[0] || 'friend'}!
              </h3>
              <p className="text-[15px] text-neutral-600 leading-[1.6] mb-6">
                Our team will reply to{' '}
                <span className="font-semibold text-neutral-900">{formState.email}</span> shortly.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setFormState({
                    name: '',
                    email: '',
                    phone: '',
                    city: '',
                    handle: '',
                    message: ''
                  });
                }}
                className="px-6 py-3 rounded-full text-[14px] font-bold text-white bg-[#FF184C] hover:bg-[#E01442] transition-colors cursor-pointer"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-semibold text-neutral-700 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Sarah Mitchell"
                    value={formState.name}
                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-[15px] text-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#FF184C]/30 focus:border-[#FF184C]"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-neutral-700 mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="sarah@realty.com"
                    value={formState.email}
                    onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-[15px] text-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#FF184C]/30 focus:border-[#FF184C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-semibold text-neutral-700 mb-1.5">
                    Phone / WhatsApp
                  </label>
                  <input
                    type="tel"
                    placeholder="+1 (512) 555-0194"
                    value={formState.phone}
                    onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-[15px] text-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#FF184C]/30 focus:border-[#FF184C]"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-neutral-700 mb-1.5">
                    City / Target Market *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Austin, TX"
                    value={formState.city}
                    onChange={(e) => setFormState({ ...formState, city: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-[15px] text-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#FF184C]/30 focus:border-[#FF184C]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-neutral-700 mb-1.5">
                  Instagram Handle / Any Socials
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400">
                    <InstagramIcon size={15} />
                  </span>
                  <input
                    type="text"
                    placeholder="@sarah.sells.austin or website.com"
                    value={formState.handle}
                    onChange={(e) => setFormState({ ...formState, handle: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-300 text-[15px] text-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#FF184C]/30 focus:border-[#FF184C]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-neutral-700 mb-1.5">
                  Message
                </label>
                <textarea
                  rows={3}
                  placeholder="Tell me what you're looking to achieve..."
                  value={formState.message}
                  onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-[15px] text-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#FF184C]/30 focus:border-[#FF184C] resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-[16px] font-bold text-white bg-[#FF184C] hover:bg-[#E01442] disabled:opacity-70 shadow-lg shadow-[#FF184C]/25 hover:shadow-xl hover:shadow-[#FF184C]/35 transition-all cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    <span>Connect with us</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
