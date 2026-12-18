import React, { useState } from 'react';
import { X, Check, Send, Loader2 } from 'lucide-react';
import { InstagramIcon } from './BrandIcons';
import { submitToGoogleForm } from '../lib/googleFormSubmit';

export default function AuditModal({ isOpen, onClose }) {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    handle: '',
    city: '',
    message: ''
  });

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      await submitToGoogleForm(formData);
      setSubmitted(true);
    } catch (err) {
      console.error('Google Form submission error:', err);
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setFormData({
      name: '',
      email: '',
      phone: '',
      handle: '',
      city: '',
      message: ''
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl sm:rounded-3xl max-w-lg w-full p-5 sm:p-8 text-neutral-900 shadow-2xl relative animate-in fade-in zoom-in duration-200 max-h-[92vh] overflow-y-auto">
        <button
          onClick={handleReset}
          aria-label="Close modal"
          className="absolute top-5 right-5 p-2 rounded-full hover:bg-neutral-100 text-neutral-400 hover:text-black cursor-pointer transition-colors"
        >
          <X size={18} />
        </button>

        {!submitted ? (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <img
                src="/assets/alias-logo.png"
                alt="ALIAS"
                className="h-6 w-auto object-contain"
              />
              <span className="px-2.5 py-0.5 rounded-full text-[13px] leading-[1.4] font-bold bg-rose-50 text-[#FF184C] border border-rose-200/80">
                Connect with me
              </span>
            </div>

            <h2 className="text-[26px] md:text-[32px] leading-[1.25] font-bold text-neutral-900 mb-2">
              Let’s grow your real estate brand
            </h2>
            <p className="text-[15px] leading-[1.6] text-neutral-500 mb-5">
              Fill out your details below and I’ll personally reach out with ideas tailored to your market.
            </p>

            <form onSubmit={handleSubmit} className="space-y-3.5 text-left">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[13px] leading-[1.4] font-semibold text-neutral-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Sarah Mitchell"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-[15px] focus:outline-none focus:ring-2 focus:ring-[#FF184C]/30 focus:border-[#FF184C]"
                  />
                </div>
                <div>
                  <label className="block text-[13px] leading-[1.4] font-semibold text-neutral-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="sarah@realty.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-[15px] focus:outline-none focus:ring-2 focus:ring-[#FF184C]/30 focus:border-[#FF184C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[13px] leading-[1.4] font-semibold text-neutral-700 mb-1">
                    Phone / WhatsApp
                  </label>
                  <input
                    type="tel"
                    placeholder="+1 (512) 555-0194"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-[15px] focus:outline-none focus:ring-2 focus:ring-[#FF184C]/30 focus:border-[#FF184C]"
                  />
                </div>
                <div>
                  <label className="block text-[13px] leading-[1.4] font-semibold text-neutral-700 mb-1">
                    City / Target Market *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Austin, TX"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-[15px] focus:outline-none focus:ring-2 focus:ring-[#FF184C]/30 focus:border-[#FF184C]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[13px] leading-[1.4] font-semibold text-neutral-700 mb-1">
                  Instagram Handle or Website
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400">
                    <InstagramIcon size={15} />
                  </span>
                  <input
                    type="text"
                    placeholder="@sarah.sells.austin or website.com"
                    value={formData.handle}
                    onChange={(e) => setFormData({ ...formData, handle: e.target.value })}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-neutral-300 text-[15px] focus:outline-none focus:ring-2 focus:ring-[#FF184C]/30 focus:border-[#FF184C]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[13px] leading-[1.4] font-semibold text-neutral-700 mb-1">
                  Message
                </label>
                <textarea
                  rows={2}
                  placeholder="Tell me what you're looking to achieve..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-[15px] focus:outline-none focus:ring-2 focus:ring-[#FF184C]/30 focus:border-[#FF184C] resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-full bg-[#FF184C] hover:bg-[#E01442] disabled:opacity-70 text-white font-bold text-[16px] leading-[1.4] shadow-md shadow-[#FF184C]/25 transition-all cursor-pointer flex items-center justify-center gap-2 mt-1"
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    <span>Connect with me</span>
                  </>
                )}
              </button>
            </form>
          </div>
        ) : (
          <div className="text-center py-6">
            <div className="w-14 h-14 rounded-full bg-rose-100 text-[#FF184C] flex items-center justify-center mx-auto mb-4">
              <Check size={28} />
            </div>

            <h2 className="text-[26px] md:text-[32px] leading-[1.3] font-bold text-neutral-900 mb-2">
              Thanks, {formData.name.split(' ')[0] || 'friend'}!
            </h2>
            <p className="text-[15px] leading-[1.6] text-neutral-600 mb-6 max-w-sm mx-auto">
              Your details are in. I’ll reach out to{' '}
              <span className="font-semibold text-neutral-900">{formData.email}</span> shortly.
            </p>

            <button
              type="button"
              onClick={handleReset}
              className="w-full py-3 rounded-full bg-[#FF184C] hover:bg-[#E01442] text-white font-bold text-[15px] shadow-md shadow-[#FF184C]/25 transition-all cursor-pointer"
            >
              Back to website
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
