import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Lock,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  CreditCard,
  AlertCircle,
} from 'lucide-react';

const PLANS = [
  {
    id: 'foundation',
    name: 'Foundation',
    badge: 'Starter',
    monthlyAmount: 800,
    quarterlyAmount: 2160,
    quarterlyMonthly: '$720/mo',
    weekly: '5 Reels/wk · 6 Posts/wk',
    features: [
      '25 Posts / month (18 Carousels + 7 Static)',
      '22 Reel scripts with different hooks',
      '20 edited Reels / month (3 Normal + 2 Trial)',
      'Weekly Audit & Advisory',
    ],
  },
  {
    id: 'growth',
    name: 'Growth',
    badge: 'Core · Most Popular',
    monthlyAmount: 1500,
    quarterlyAmount: 4050,
    quarterlyMonthly: '$1,350/mo',
    weekly: '8 Reels/wk · 12 Posts/wk',
    featured: true,
    features: [
      '50 Posts / month (35 Carousels + 15 Static)',
      '34 Reel scripts with different hooks',
      '32 edited Reels / month (5 Normal + 3 Trial)',
      'DM Openers, Follow Up & Tactical Insights',
      'Weekly Audit & Market Trends Research',
      'Meta/IG Ads management (ad spend separate)',
    ],
  },
  {
    id: 'scale',
    name: 'Scale',
    badge: 'Maximum Volume',
    monthlyAmount: 2800,
    quarterlyAmount: 7500,
    quarterlyMonthly: '$2,500/mo',
    weekly: '15 Reels/wk · 21 Posts/wk',
    features: [
      '85 Posts / month (60 Carousels + 25 Static)',
      '65 Reel scripts + scripts for all content',
      '60 edited Reels / month (10 Normal + 5 Trial)',
      '5 Additional Trial Reels / month FREE',
      'Competitor Analysis & Market Trends Research',
      'Meta/IG Ads management (ad spend separate)',
    ],
  },
];

const COMMON_INCLUDED = [
  'Private Vantage Client CRM Access',
  'Monthly Content Calendar & 1-Click Approvals',
  'Live Reels Performance Analytics',
  'Centralized Docs, Contracts & Billing',
];

const formatUsd = (amount) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);

export default function RemitPortalPage() {
  const initialParams = useMemo(() => {
    if (typeof window === 'undefined') return { plan: 'growth', billing: 'monthly' };
    const sp = new URLSearchParams(window.location.search);
    const p = (sp.get('plan') || '').toLowerCase();
    const b = (sp.get('billing') || '').toLowerCase();
    return {
      plan: PLANS.some((item) => item.id === p) ? p : 'growth',
      billing: b === 'quarterly' ? 'quarterly' : 'monthly',
    };
  }, []);

  const [selectedPlanId, setSelectedPlanId] = useState(initialParams.plan);
  const [billing, setBilling] = useState(initialParams.billing);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [brokerage, setBrokerage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [noticeMsg, setNoticeMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Keep this hidden route unindexed
  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Client Settlement Portal | ALIAS Estates';

    let robotsMeta = document.querySelector('meta[name="robots"]');
    const prevRobots = robotsMeta ? robotsMeta.getAttribute('content') : null;
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.setAttribute('name', 'robots');
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.setAttribute('content', 'noindex, nofollow, noarchive');

    return () => {
      document.title = prevTitle;
      if (robotsMeta && prevRobots !== null) {
        robotsMeta.setAttribute('content', prevRobots);
      }
    };
  }, []);

  const selectedPlan = useMemo(
    () => PLANS.find((p) => p.id === selectedPlanId) || PLANS[1],
    [selectedPlanId]
  );

  const totalAmount =
    billing === 'monthly' ? selectedPlan.monthlyAmount : selectedPlan.quarterlyAmount;

  const handleCheckout = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setNoticeMsg('');

    const cleanName = fullName.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();

    if (!cleanName) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (cleanPhone.replace(/\D/g, '').length < 7) {
      setErrorMsg('Please enter a valid phone or WhatsApp number.');
      return;
    }

    const rzpKey = import.meta.env.VITE_RAZORPAY_KEY_ID || '';
    if (!rzpKey) {
      setNoticeMsg(
        `UI verified for ${selectedPlan.name} (${billing === 'monthly' ? 'Monthly' : 'Quarterly'} · ${formatUsd(totalAmount)} USD). Razorpay API keys are not connected yet — once you add your Razorpay Key ID and order endpoint, clicking this button will open the Razorpay payment modal.`
      );
      return;
    }

    setSubmitting(true);
    try {
      // Placeholder hook for Razorpay Standard Checkout when keys & backend order endpoint are added
      setNoticeMsg('Razorpay order endpoint is not configured yet.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-neutral-950 flex flex-col selection:bg-[#FF184C]/15 selection:text-[#FF184C]">
      {/* Minimal Private Header */}
      <header className="border-b border-neutral-200/80 bg-white/85 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/assets/alias-logo.png"
              alt="ALIAS Estates"
              className="h-7 w-auto object-contain"
            />
            <span className="hidden sm:inline-block h-4 w-px bg-neutral-200" />
            <span className="hidden sm:inline-block text-xs font-medium text-neutral-500 tracking-wide uppercase">
              Private Client Checkout
            </span>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-neutral-100 text-neutral-700 text-xs font-medium">
            <Lock className="w-3.5 h-3.5 text-emerald-600" />
            256-Bit Encrypted
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="max-w-2xl mb-8 sm:mb-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-[#FF184C] border border-rose-100 mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            ALIAS Estates · Retainer Activation
          </span>
          <div className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950">
            Activate Your <span className="font-serif italic text-[#FF184C]">Growth</span> Plan
          </div>
          <p className="mt-2 text-sm sm:text-base text-neutral-600">
            Select your package and billing cycle below, confirm your details, and proceed to secure payment.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Plan & Billing Selector */}
          <div className="lg:col-span-7 space-y-6">
            {/* Billing Cycle Toggle */}
            <div className="bg-white rounded-2xl border border-neutral-200/90 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
              <div>
                <p className="text-sm font-semibold text-neutral-900">Billing Cycle</p>
                <p className="text-xs text-neutral-500">
                  Save ~10% when billed quarterly
                </p>
              </div>
              <div className="inline-flex items-center gap-1 p-1 rounded-full bg-neutral-100 border border-neutral-200 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setBilling('monthly')}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
                    billing === 'monthly'
                      ? 'bg-neutral-950 text-white shadow-xs'
                      : 'text-neutral-600 hover:text-neutral-950'
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setBilling('quarterly')}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition cursor-pointer inline-flex items-center gap-1.5 ${
                    billing === 'quarterly'
                      ? 'bg-neutral-950 text-white shadow-xs'
                      : 'text-neutral-600 hover:text-neutral-950'
                  }`}
                >
                  Quarterly
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      billing === 'quarterly'
                        ? 'bg-[#FF184C] text-white'
                        : 'bg-rose-100 text-[#FF184C]'
                    }`}
                  >
                    -10%
                  </span>
                </button>
              </div>
            </div>

            {/* Plan Cards */}
            <div className="space-y-3.5">
              {PLANS.map((plan) => {
                const isSelected = plan.id === selectedPlanId;
                const price =
                  billing === 'monthly' ? plan.monthlyAmount : plan.quarterlyAmount;

                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => {
                      setSelectedPlanId(plan.id);
                      setNoticeMsg('');
                    }}
                    className={`w-full text-left rounded-2xl p-5 sm:p-6 border transition cursor-pointer ${
                      isSelected
                        ? 'bg-white border-[#FF184C] ring-2 ring-[#FF184C]/15 shadow-sm'
                        : 'bg-white border-neutral-200/90 hover:border-neutral-300'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                              isSelected
                                ? 'border-[#FF184C] bg-[#FF184C]'
                                : 'border-neutral-300 bg-white'
                            }`}
                          >
                            {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </span>
                          <span className="text-base sm:text-lg font-semibold text-neutral-950">{plan.name}</span>
                          <span
                            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                              plan.featured
                                ? 'bg-rose-50 text-[#FF184C] border border-rose-100'
                                : 'bg-neutral-100 text-neutral-600'
                            }`}
                          >
                            {plan.badge}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-500 pl-6">{plan.weekly}</p>
                      </div>

                      <div className="pl-6 sm:pl-0 sm:text-right">
                        <div className="text-2xl font-bold tracking-tight text-neutral-950">
                          {formatUsd(price)}
                          <span className="text-xs font-medium text-neutral-500 ml-1">
                            USD / {billing === 'monthly' ? 'mo' : 'qtr'}
                          </span>
                        </div>
                        {billing === 'quarterly' && (
                          <p className="text-[11px] font-medium text-emerald-700">
                            Equivalent to {plan.quarterlyMonthly}
                          </p>
                        )}
                      </div>
                    </div>

                    {isSelected && (
                      <div className="mt-4 pt-4 border-t border-neutral-100 grid grid-cols-1 sm:grid-cols-2 gap-2 pl-0 sm:pl-6">
                        {plan.features.map((feat) => (
                          <div key={feat} className="flex items-start gap-2 text-xs text-neutral-700">
                            <Check className="w-3.5 h-3.5 text-[#FF184C] shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Included Across All Plans */}
            <div className="bg-white rounded-2xl border border-neutral-200/80 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-3">
                Included With Every Plan
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {COMMON_INCLUDED.map((item) => (
                  <div key={item} className="flex items-center gap-2 text-xs text-neutral-700">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Client Details & Order Summary */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <form
              onSubmit={handleCheckout}
              className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-5 sm:p-6 space-y-5"
            >
              <div>
                <div className="text-base font-semibold text-neutral-950">Client &amp; Billing Details</div>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Pre-filled into Razorpay checkout for your receipt &amp; onboarding.
                </p>
              </div>

              <div className="space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Full Name <span className="text-[#FF184C]">*</span>
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Elena Vance"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF184C]/20 focus:border-[#FF184C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Email Address <span className="text-[#FF184C]">*</span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="elena@brokerage.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF184C]/20 focus:border-[#FF184C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Phone / WhatsApp <span className="text-[#FF184C]">*</span>
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (512) 555-0194"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF184C]/20 focus:border-[#FF184C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Brokerage / Team Name <span className="text-neutral-400">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={brokerage}
                    onChange={(e) => setBrokerage(e.target.value)}
                    placeholder="ALIAS Estates Austin"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF184C]/20 focus:border-[#FF184C]"
                  />
                </div>
              </div>

              {/* Order Summary */}
              <div className="rounded-xl bg-neutral-50 border border-neutral-200/80 p-4 space-y-2">
                <div className="flex items-center justify-between text-xs text-neutral-600">
                  <span>Selected Plan</span>
                  <span className="font-semibold text-neutral-900">
                    {selectedPlan.name} ({billing === 'monthly' ? 'Monthly' : 'Quarterly'})
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-neutral-600">
                  <span>Output Cadence</span>
                  <span>{selectedPlan.weekly}</span>
                </div>
                <div className="pt-2 border-t border-neutral-200 flex items-baseline justify-between">
                  <span className="text-sm font-semibold text-neutral-900">Total Due</span>
                  <span className="text-xl font-bold text-neutral-950">
                    {formatUsd(totalAmount)}{' '}
                    <span className="text-xs font-medium text-neutral-500">USD</span>
                  </span>
                </div>
              </div>

              {errorMsg && (
                <div className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-700">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {noticeMsg && (
                <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-800">
                  <CreditCard className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{noticeMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-5 rounded-xl bg-[#FF184C] hover:bg-[#E01442] text-white text-sm font-semibold shadow-sm transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Preparing Checkout...' : `Proceed to Pay ${formatUsd(totalAmount)} USD`}
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-center gap-2 text-[11px] text-neutral-500 pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Secured by Razorpay · Cards, NetBanking &amp; International Payments</span>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
