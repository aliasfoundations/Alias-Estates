import React, { useEffect, useState } from 'react';

export default function SplashScreen({ isAdmin = false, ready = true }) {
  const [minTimePassed, setMinTimePassed] = useState(false);
  const [fading, setFading] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMinTimePassed(true), 900);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (minTimePassed && ready && !fading) {
      setFading(true);
      const t = setTimeout(() => setHidden(true), 320);
      return () => clearTimeout(t);
    }
  }, [minTimePassed, ready, fading]);

  if (hidden) return null;

  const logoSrc = isAdmin ? '/crm-admin/assets/alias-logo.png' : '/crm/assets/alias-logo.png';

  return (
    <div
      className={`fixed inset-0 z-[100] bg-[#FAFAFA] flex flex-col items-center justify-center transition-opacity duration-300 ease-out ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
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
          0% { transform: scaleX(0); opacity: 0.3; }
          60% { transform: scaleX(1); opacity: 1; }
          100% { transform: scaleX(1); opacity: 0.85; }
        }
      `}</style>

      <div className="flex flex-col items-center gap-3.5 px-6">
        <div
          style={{
            animation: 'aliasLogoReveal 700ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
          }}
        >
          <img
            src={logoSrc}
            alt="ALIAS Estates"
            className="h-11 sm:h-12 w-auto object-contain"
          />
        </div>

        <div
          className="w-24 h-0.5 rounded-full bg-gradient-to-r from-[#FF184C] via-rose-400 to-[#FF184C] origin-left"
          style={{
            animation: 'aliasBarSweep 750ms cubic-bezier(0.22, 1, 0.36, 1) 120ms both',
          }}
        />

        <div
          className="flex items-center gap-1.5 text-sm font-semibold tracking-tight text-gray-800"
          style={{
            animation: 'aliasSubFade 450ms ease-out 260ms both',
          }}
        >
          <span className="font-kyrilla text-[#FF184C]">Vantage</span>
          {isAdmin && <span className="text-gray-700 font-bold">Admin</span>}
        </div>
      </div>
    </div>
  );
}
