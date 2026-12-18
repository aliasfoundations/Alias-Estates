import React from 'react';
import { Wifi, Battery } from 'lucide-react';

/**
 * Sleek iPhone 18 Pro Max hardware mockup with ultra-thin uniform bezel,
 * physical side buttons (Action, Volume Up/Down, Power), Dynamic Island,
 * and optional integrated status bar.
 */
export default function IPhone18ProMaxFrame({
  children,
  className = '',
  screenClassName = 'bg-white',
  statusBarClassName = 'text-neutral-900',
  showStatusBar = true
}) {
  return (
    <div className={`relative select-none ${className}`}>
      {/* Physical Left Side Buttons: Action + Volume Up + Volume Down */}
      <div className="absolute -left-[3px] top-[104px] w-[3px] h-[22px] rounded-l-sm bg-gradient-to-b from-neutral-500 via-neutral-700 to-neutral-800 z-0" />
      <div className="absolute -left-[3px] top-[142px] w-[3px] h-[44px] rounded-l-sm bg-gradient-to-b from-neutral-500 via-neutral-700 to-neutral-800 z-0" />
      <div className="absolute -left-[3px] top-[198px] w-[3px] h-[44px] rounded-l-sm bg-gradient-to-b from-neutral-500 via-neutral-700 to-neutral-800 z-0" />

      {/* Physical Right Side Button: Power / Side */}
      <div className="absolute -right-[3px] top-[160px] w-[3px] h-[64px] rounded-r-sm bg-gradient-to-b from-neutral-500 via-neutral-700 to-neutral-800 z-0" />

      {/* Outer Titanium & Glossy Black Bezel */}
      <div className="relative w-full h-full rounded-[48px] sm:rounded-[52px] p-[6px] sm:p-[7px] bg-[#0b0c0e] ring-1 ring-neutral-500/35 shadow-[0_14px_34px_-12px_rgba(0,0,0,0.18)] flex flex-col z-10">
        {/* Inner Display Screen */}
        <div
          className={`relative w-full flex-1 rounded-[42px] sm:rounded-[45px] overflow-hidden flex flex-col justify-between ${screenClassName}`}
        >
          {showStatusBar && (
            <div
              className={`flex items-center justify-between px-6 pt-3 pb-1.5 shrink-0 ${statusBarClassName}`}
            >
              {/* Time */}
              <span className="text-[12px] font-bold tracking-tight w-12 text-left">9:41</span>

              {/* Dynamic Island */}
              <div className="w-[88px] sm:w-[96px] h-[24px] bg-black rounded-full flex items-center justify-end pr-2 shadow-inner">
                <span className="w-2.5 h-2.5 rounded-full bg-[#11131a] border border-neutral-800 flex items-center justify-center">
                  <span className="w-1 h-1 rounded-full bg-indigo-950/90" />
                </span>
              </div>

              {/* Signal Bars + Wi-Fi + Battery */}
              <div className="flex items-center justify-end gap-1.5 w-12">
                <div className="flex items-end gap-[1.5px] h-[9px]">
                  <span className="w-[2px] h-[3px] rounded-full bg-current" />
                  <span className="w-[2px] h-[5px] rounded-full bg-current" />
                  <span className="w-[2px] h-[7px] rounded-full bg-current" />
                  <span className="w-[2px] h-[9px] rounded-full bg-current" />
                </div>
                <Wifi size={11} strokeWidth={2.4} />
                <Battery size={14} strokeWidth={2.2} />
              </div>
            </div>
          )}

          {children}
        </div>
      </div>
    </div>
  );
}
