import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';

export default function Navbar({ onOpenAudit }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 flex justify-center transition-[padding] duration-200 ${
          scrolled ? 'pt-3 px-4' : 'pt-3 px-4 md:pt-6 md:px-6'
        }`}
      >
        <div
          className={`w-full flex items-center justify-between border-0 outline-none ring-0 transition-[max-width,background-color,box-shadow] duration-200 ${
            scrolled
              ? 'max-w-4xl bg-white/95 backdrop-blur-sm shadow-[0_8px_30px_rgba(0,0,0,0.06)] rounded-full px-5 py-2.5'
              : 'max-w-7xl bg-white/95 md:bg-transparent shadow-[0_4px_20px_rgba(0,0,0,0.05)] md:shadow-none rounded-full md:rounded-none px-4 py-2 md:px-2 md:py-2'
          }`}
        >
          {/* Brand Logo */}
          <a href="#" className="flex items-center gap-2 group">
            <img
              src="/assets/alias-logo.png"
              alt="ALIAS Logo"
              className="h-7 w-auto object-contain transition-transform group-hover:scale-105"
            />
          </a>

          {/* Center Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 text-[14px] leading-[1.4] font-medium text-neutral-600">
            <a href="#dashboard" className="hover:text-black transition-colors">
              Our dashboard
            </a>
            <a href="#testimonials" className="hover:text-black transition-colors">
              Testimonials
            </a>
            <a href="#faq" className="hover:text-black transition-colors">
              FAQ
            </a>
            <a href="#connect" className="hover:text-black transition-colors">
              Connect
            </a>
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden md:flex items-center gap-3">
            <button
              onClick={() => onOpenAudit('signup')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[14px] leading-[1.4] font-bold bg-[#FF184C] hover:bg-[#E01442] text-white shadow-sm hover:shadow-md hover:shadow-[#FF184C]/25 transition-all cursor-pointer group"
            >
              <span>Get started</span>
              <span className="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center text-[10px] group-hover:translate-x-0.5 transition-transform text-white">
                →
              </span>
            </button>
          </div>

          {/* Mobile hamburger button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1.5 text-neutral-700 hover:text-black rounded-lg"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="fixed inset-x-4 top-20 z-50 p-6 bg-white/95 backdrop-blur-xl border-0 outline-none rounded-3xl shadow-2xl flex flex-col gap-4 md:hidden">
          <a
            href="#dashboard"
            onClick={() => setMobileMenuOpen(false)}
            className="text-[16px] leading-[1.6] font-medium text-neutral-700 py-1"
          >
            Our dashboard
          </a>
          <a
            href="#testimonials"
            onClick={() => setMobileMenuOpen(false)}
            className="text-[16px] leading-[1.6] font-medium text-neutral-700 py-1"
          >
            Testimonials
          </a>
          <a
            href="#faq"
            onClick={() => setMobileMenuOpen(false)}
            className="text-[16px] leading-[1.6] font-medium text-neutral-700 py-1"
          >
            FAQ
          </a>
          <a
            href="#connect"
            onClick={() => setMobileMenuOpen(false)}
            className="text-[16px] leading-[1.6] font-medium text-neutral-700 py-1"
          >
            Connect
          </a>
          <div className="h-px bg-black/5 my-1" />
          <div className="flex flex-col gap-2 pt-2">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAudit('signup');
              }}
              className="w-full py-2.5 text-center text-[14px] leading-[1.4] font-bold text-white bg-[#FF184C] hover:bg-[#E01442] rounded-full transition-colors"
            >
              Get started
            </button>
          </div>
        </div>
      )}
    </>
  );
}
