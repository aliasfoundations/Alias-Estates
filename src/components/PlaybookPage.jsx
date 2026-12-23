import React, { useEffect, useState } from 'react';
import { ArrowLeft, Download, ExternalLink, Send } from 'lucide-react';

const GOOGLE_FORM_ACTION_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLSf4f7Qq_P0eppleWl7YdTX9xCHHixLFXucPy_haHnKEz24zHA/formResponse';
const PLAYBOOK_PDF_URL = '/playbook.pdf';

const ROLE_OPTIONS = [
  'Solo Real Estate Agent',
  'Team Lead',
  'Brokerage Owner',
  'Luxury / New Development Advisor',
];

const GOAL_OPTIONS = [
  'Stay consistent with Reels & build local authority',
  'Generate more inbound buyer & seller leads',
  'Scale faster with done-for-you content & ads',
  'Just exploring for now',
];

function ChoiceGroup({ label, options, value, otherValue, onSelect, onOtherChange, hasError }) {
  const isOther = value === '__other__';

  return (
    <div className="space-y-2">
      <label className="block text-[13px] font-semibold text-neutral-700">
        {label}
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {options.map((opt) => {
          const active = value === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onSelect(opt)}
              className={`px-3.5 py-2.5 rounded-xl border text-[13.5px] text-left font-medium transition cursor-pointer flex items-center gap-2.5 ${
                active
                  ? 'border-[#FF184C] bg-rose-50/70 text-[#FF184C] font-semibold'
                  : hasError
                  ? 'border-rose-300 bg-white text-neutral-700 hover:border-neutral-400'
                  : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50/60'
              }`}
            >
              <span
                className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                  active ? 'border-[#FF184C]' : 'border-neutral-300'
                }`}
              >
                {active && <span className="w-2 h-2 rounded-full bg-[#FF184C]" />}
              </span>
              <span className="leading-snug">{opt}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => onSelect('__other__')}
          className={`px-3.5 py-2.5 rounded-xl border text-[13.5px] text-left font-medium transition cursor-pointer flex items-center gap-2.5 sm:col-span-2 ${
            isOther
              ? 'border-[#FF184C] bg-rose-50/70 text-[#FF184C] font-semibold'
              : hasError
              ? 'border-rose-300 bg-white text-neutral-700 hover:border-neutral-400'
              : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50/60'
          }`}
        >
          <span
            className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
              isOther ? 'border-[#FF184C]' : 'border-neutral-300'
            }`}
          >
            {isOther && <span className="w-2 h-2 rounded-full bg-[#FF184C]" />}
          </span>
          <span>Other</span>
        </button>
      </div>

      {isOther && (
        <input
          type="text"
          required
          placeholder="Please type your answer..."
          value={otherValue}
          onChange={(e) => onOtherChange(e.target.value)}
          className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-[15px] text-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#FF184C]/30 focus:border-[#FF184C]"
        />
      )}
    </div>
  );
}

export default function PlaybookPage() {
  const [formState, setFormState] = useState({
    fullName: '',
    email: '',
    instagram: '',
    role: '',
    roleOther: '',
    city: '',
    goal: '',
    goalOther: '',
  });
  const [loadingPlaybook, setLoadingPlaybook] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (!loadingPlaybook || unlocked) return undefined;

    const timer = setTimeout(() => {
      setUnlocked(true);
      setLoadingPlaybook(false);
    }, 2500);

    return () => clearTimeout(timer);
  }, [loadingPlaybook, unlocked]);

  const handleDownloadPlaybook = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      const res = await fetch(PLAYBOOK_PDF_URL, { credentials: 'same-origin' });
      if (!res.ok) throw new Error(`Download failed (${res.status})`);
      const blob = new Blob([await res.arrayBuffer()], { type: 'application/pdf' });
      const file = new File([blob], 'ALIAS-Playbook.pdf', { type: 'application/pdf' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file] });
        return;
      }

      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = 'ALIAS-Playbook.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
    } catch (err) {
      if (err?.name !== 'AbortError') {
        window.open(PLAYBOOK_PDF_URL, '_blank', 'noopener,noreferrer');
      }
    } finally {
      setDownloading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loadingPlaybook) return;

    const roleMissing = !formState.role || (formState.role === '__other__' && !formState.roleOther.trim());
    const goalMissing = !formState.goal || (formState.goal === '__other__' && !formState.goalOther.trim());
    if (roleMissing || goalMissing) {
      setValidationError('Please choose or type both your role and your 90-day goal.');
      return;
    }
    setValidationError('');

    const body = new URLSearchParams();
    body.append('entry.355242606', formState.fullName.trim());
    body.append('entry.2084592719', formState.email.trim());
    body.append('entry.1405784207', formState.instagram.trim());

    if (formState.role === '__other__') {
      body.append('entry.1822437647', '__other_option__');
      body.append('entry.1822437647.other_option_response', formState.roleOther.trim());
    } else {
      body.append('entry.1822437647', formState.role);
    }

    body.append('entry.1881001471', formState.city.trim());

    if (formState.goal === '__other__') {
      body.append('entry.1018130281', '__other_option__');
      body.append('entry.1018130281.other_option_response', formState.goalOther.trim());
    } else {
      body.append('entry.1018130281', formState.goal);
    }

    setLoadingPlaybook(true);
    try {
      await fetch(GOOGLE_FORM_ACTION_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
      });
    } catch {
      // no-cors throws only on offline; proceed to unlock
    }
  };

  return (
    <div className="min-h-screen bg-white text-neutral-900 flex flex-col">
      {loadingPlaybook && (
        <div className="fixed inset-0 z-[100] bg-[#FAFAFA] flex flex-col items-center justify-center">
          <style>{`
            @keyframes aliasLogoReveal {
              0% {
                opacity: 0;
                transform: scale(0.84) translateY(8px);
                clip-path: inset(0 100% 0 0);
              }
              55% {
                opacity: 1;
                transform: scale(1.03) translateY(0);
                clip-path: inset(0 0% 0 0);
              }
              100% {
                opacity: 1;
                transform: scale(1) translateY(0);
                clip-path: inset(0 0% 0 0);
              }
            }
            @keyframes aliasSubFade {
              0% { opacity: 0; transform: translateY(6px); }
              100% { opacity: 1; transform: translateY(0); }
            }
            @keyframes aliasBarSweep {
              0% { transform: scaleX(0); opacity: 0.35; }
              55% { transform: scaleX(1); opacity: 1; }
              100% { transform: scaleX(1); opacity: 0.85; }
            }
          `}</style>
          <div className="flex flex-col items-center gap-3.5 px-6">
            <div style={{ animation: 'aliasLogoReveal 700ms cubic-bezier(0.22, 1, 0.36, 1) forwards' }}>
              <img
                src="/crm/assets/alias-logo.png"
                alt="ALIAS Estates"
                className="h-11 sm:h-12 w-auto object-contain"
              />
            </div>
            <div
              className="w-24 h-0.5 rounded-full bg-gradient-to-r from-[#FF184C] via-rose-400 to-[#FF184C] origin-left"
              style={{ animation: 'aliasBarSweep 1600ms cubic-bezier(0.22, 1, 0.36, 1) 120ms infinite' }}
            />
            <div
              className="text-sm font-semibold tracking-widest uppercase text-[#FF184C]"
              style={{ animation: 'aliasSubFade 450ms ease-out 240ms both' }}
            >
              Playbook
            </div>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-neutral-200/80">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <a
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-600 hover:text-neutral-900 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to ALIAS Estates
          </a>
          <div className="flex items-center gap-2">
            <img src="/crm/assets/alias-logo.png" alt="ALIAS Estates" className="h-6 object-contain" />
            <span className="text-xs font-bold uppercase tracking-widest text-[#FF184C]">
              Playbook
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-12 sm:py-16">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-neutral-200 text-[13px] font-semibold text-neutral-700 mb-5 shadow-xs">
            <span>Exclusive Resource</span>
          </div>

          <h1 className="text-[28px] md:text-[36px] lg:text-[42px] font-bold tracking-tight text-neutral-900 leading-[1.25] mb-3">
            Get the ALIAS{' '}
            <span className="font-playfair italic font-bold text-[#FF184C]">Playbook</span>
          </h1>

          <p className="text-[15px] sm:text-[16px] text-neutral-600 leading-[1.6] max-w-xl mx-auto">
            Tell us a bit about your market and goals to unlock your Playbook PDF download link.
          </p>
        </div>

        <div className="rounded-3xl bg-white border border-neutral-200/90 p-7 sm:p-10 shadow-[0_15px_45px_rgba(0,0,0,0.05)] text-left">
          {unlocked ? (
            <div className="py-6 text-center max-w-md mx-auto space-y-5">
              <h2 className="text-[24px] font-bold text-neutral-900">
                Your ALIAS Playbook is ready, {formState.fullName.split(' ')[0] || 'friend'}!
              </h2>
              <p className="text-[15px] text-neutral-600 leading-[1.6]">
                Click below to download your copy of The Modern Realtor&apos;s Content &amp; Authority Playbook.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  disabled={downloading}
                  onClick={handleDownloadPlaybook}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-[15px] font-bold text-white bg-[#FF184C] hover:bg-[#E01442] disabled:opacity-60 shadow-[0_8px_24px_rgba(255,24,76,0.28)] transition cursor-pointer"
                >
                  <Download size={17} />
                  {downloading ? 'Preparing PDF...' : 'Download Playbook PDF'}
                </button>
                <a
                  href={PLAYBOOK_PDF_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-[14px] font-semibold text-neutral-800 bg-neutral-100 hover:bg-neutral-200 transition"
                >
                  <ExternalLink size={16} />
                  View Online
                </a>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-semibold text-neutral-700 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Sarah Mitchell"
                    value={formState.fullName}
                    onChange={(e) => setFormState({ ...formState, fullName: e.target.value })}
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
                    What&apos;s your Instagram Handle?
                  </label>
                  <input
                    type="text"
                    placeholder="@sarahmitchellrealty"
                    value={formState.instagram}
                    onChange={(e) => setFormState({ ...formState, instagram: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-[15px] text-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#FF184C]/30 focus:border-[#FF184C]"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-neutral-700 mb-1.5">
                    What is your City / Market? *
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

              <ChoiceGroup
                label="What best describes your role? *"
                options={ROLE_OPTIONS}
                value={formState.role}
                otherValue={formState.roleOther}
                hasError={Boolean(validationError && !formState.role)}
                onSelect={(role) => {
                  setFormState({ ...formState, role });
                  setValidationError('');
                }}
                onOtherChange={(roleOther) => setFormState({ ...formState, roleOther })}
              />

              <ChoiceGroup
                label="What's your #1 goal for the next 90 days? *"
                options={GOAL_OPTIONS}
                value={formState.goal}
                otherValue={formState.goalOther}
                hasError={Boolean(validationError && !formState.goal)}
                onSelect={(goal) => {
                  setFormState({ ...formState, goal });
                  setValidationError('');
                }}
                onOtherChange={(goalOther) => setFormState({ ...formState, goalOther })}
              />

              {validationError && (
                <p className="text-xs font-medium text-[#FF184C]">{validationError}</p>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3.5 px-6 rounded-full text-[15px] font-bold text-white bg-[#FF184C] hover:bg-[#E01442] shadow-[0_8px_24px_rgba(255,24,76,0.28)] transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send size={16} />
                  Unlock &amp; Open Playbook
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
