import React, { useState } from 'react';
import { X, Sparkles, Check, ArrowRight, Globe, MapPin } from 'lucide-react';
import { InstagramIcon } from './BrandIcons';

export default function AuditModal({ isOpen, onClose, onOpenClientDashboard, initialContext }) {
  const [step, setStep] = useState('form'); // 'form' | 'analyzing' | 'complete'
  const [formData, setFormData] = useState({
    name: '',
    handle: '',
    city: '',
    email: ''
  });
  const [analyzingStep, setAnalyzingStep] = useState(0);

  if (!isOpen) return null;

  const handleStartAnalysis = (e) => {
    e.preventDefault();
    setStep('analyzing');

    // Simulate real AI analysis steps
    setTimeout(() => setAnalyzingStep(1), 1000);
    setTimeout(() => setAnalyzingStep(2), 2200);
    setTimeout(() => setAnalyzingStep(3), 3400);
    setTimeout(() => setStep('complete'), 4500);
  };

  const handleReset = () => {
    setStep('form');
    setAnalyzingStep(0);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl sm:rounded-3xl max-w-lg w-full p-5 sm:p-8 text-neutral-900 shadow-2xl relative animate-in fade-in zoom-in duration-200 max-h-[92vh] overflow-y-auto">
        <button
          onClick={handleReset}
          className="absolute top-5 right-5 p-2 rounded-full hover:bg-neutral-100 text-neutral-400 hover:text-black cursor-pointer transition-colors"
        >
          <X size={18} />
        </button>

        {step === 'form' && (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <img
                src="/assets/alias-logo.png"
                alt="ALIAS"
                className="h-6 w-auto object-contain"
              />
              <span className="px-2 py-0.5 rounded-full text-[14px] leading-[1.4] font-bold bg-rose-50 text-[#E11D48] border border-lime-200">
                Free 30-Day Audit
              </span>
            </div>

            <h2 className="text-[28px] md:text-[32px] lg:text-[40px] leading-[1.3] font-bold text-neutral-900 mb-2">
              Get your custom content calendar
            </h2>
            <p className="text-[16px] md:text-[16px] lg:text-[18px] leading-[1.6] text-neutral-500 mb-6">
              Enter your real estate details. ALIAS will analyze your market and build your next 30 days of posts.
            </p>

            <form onSubmit={handleStartAnalysis} className="space-y-4 text-left">
              <div>
                <label className="block text-[14px] leading-[1.4] font-semibold text-neutral-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sarah Mitchell"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-[16px] lg:text-[18px] leading-[1.6] focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              <div>
                <label className="block text-[14px] leading-[1.4] font-semibold text-neutral-700 mb-1">
                  Instagram Handle or Website
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400">
                    <InstagramIcon size={15} />
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="@sarah.sells.austin or website.com"
                    value={formData.handle}
                    onChange={(e) => setFormData({ ...formData, handle: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-300 text-[16px] lg:text-[18px] leading-[1.6] focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[14px] leading-[1.4] font-semibold text-neutral-700 mb-1">
                    City / Target Market
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Austin, TX"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-[16px] lg:text-[18px] leading-[1.6] focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div>
                  <label className="block text-[14px] leading-[1.4] font-semibold text-neutral-700 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="sarah@realty.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-[16px] lg:text-[18px] leading-[1.6] focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#FF184C] hover:bg-[#E01442] text-white font-bold text-[16px] lg:text-[18px] leading-[1.4] shadow-md shadow-[#FF184C]/25 transition-all cursor-pointer mt-2"
              >
                Generate My Free Content Audit
              </button>

              <div className="text-center text-[14px] leading-[1.4] text-neutral-400">
                🔒 No credit card required • Instant live preview
              </div>
            </form>
          </div>
        )}

        {step === 'analyzing' && (
          <div className="py-8 text-center space-y-6">
            <div className="relative w-16 h-16 mx-auto">
              <div className="absolute inset-0 rounded-full border-4 border-neutral-200 border-t-lime-500 animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center text-[#FF184C]">
                <Sparkles size={22} className="animate-pulse" />
              </div>
            </div>

            <div>
              <h2 className="text-[28px] md:text-[32px] lg:text-[40px] leading-[1.3] font-bold text-neutral-900 mb-1">
                ALIAS is building your real estate calendar
              </h2>
              <p className="text-[14px] leading-[1.4] text-neutral-500">
                Analyzing profile for {formData.handle || '@sarah.sells.austin'} in {formData.city || 'Austin'}...
              </p>
            </div>

            <div className="space-y-3 max-w-xs mx-auto text-left text-[14px] leading-[1.4]">
              <div className="flex items-center gap-2 text-neutral-800">
                <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] shrink-0 ${analyzingStep >= 1 ? 'bg-rose-500 text-white' : 'bg-neutral-200 text-neutral-400'}`}>
                  ✓
                </span>
                <span>Extracting brand identity and typography</span>
              </div>
              <div className="flex items-center gap-2 text-neutral-800">
                <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] shrink-0 ${analyzingStep >= 2 ? 'bg-rose-500 text-white' : 'bg-neutral-200 text-neutral-400'}`}>
                  ✓
                </span>
                <span>Calculating {formData.city || 'local'} MLS market comps & trends</span>
              </div>
              <div className="flex items-center gap-2 text-neutral-800">
                <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] shrink-0 ${analyzingStep >= 3 ? 'bg-rose-500 text-white' : 'bg-neutral-200 text-neutral-400'}`}>
                  ✓
                </span>
                <span>Generating 30 custom carousels & video scripts</span>
              </div>
            </div>
          </div>
        )}

        {step === 'complete' && (
          <div className="text-center py-4">
            <div className="w-14 h-14 rounded-full bg-rose-100 text-[#FF184C] flex items-center justify-center mx-auto mb-4">
              <Check size={28} />
            </div>

            <h2 className="text-[28px] md:text-[32px] lg:text-[40px] leading-[1.3] font-bold text-neutral-900 mb-2">
              Your 30-Day Calendar is Ready!
            </h2>
            <p className="text-[16px] md:text-[16px] lg:text-[18px] leading-[1.6] text-neutral-600 mb-6 max-w-sm mx-auto">
              We generated 30 tailored posts for <span className="font-semibold text-neutral-900">{formData.name || 'Sarah Mitchell'}</span> in <span className="font-semibold text-neutral-900">{formData.city || 'Austin, TX'}</span>.
            </p>

            <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 mb-6 text-left">
              <div className="flex items-center justify-between text-[14px] leading-[1.4] font-semibold pb-2 border-b border-neutral-200 mb-3">
                <span>Summary Breakdown</span>
                <span className="text-[#FF184C]">30 Posts Scheduled</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[14px] leading-[1.4] text-neutral-600">
                <div>• 12 Local Market Carousels</div>
                <div>• 8 Video Tour Scripts</div>
                <div>• 6 Buyer & Seller Guides</div>
                <div>• 4 Just Listed / Sold Features</div>
              </div>
            </div>

            <button
              onClick={() => {
                setStep('form');
                setAnalyzingStep(0);
                if (onOpenClientDashboard) {
                  onOpenClientDashboard();
                } else {
                  onClose();
                }
              }}
              className="w-full py-3 rounded-full bg-[#FF184C] hover:bg-[#E01442] text-white font-bold text-[16px] lg:text-[18px] leading-[1.4] shadow-md shadow-[#FF184C]/25 transition-all cursor-pointer"
            >
              Access Your Calendar Dashboard →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
