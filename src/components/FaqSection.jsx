import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0);

  const faqs = [
    {
      q: "Will my posts look like every other agent's?",
      a: 'No. ALIAS tailors every post to your business, your market, your tone, your brand and your photos. You start from a format that works, but the result looks like you.'
    },
    {
      q: 'Why not just use ChatGPT and Canva?',
      a: 'ChatGPT writes generic prompts that sound like a robot, and Canva forces you to spend hours resizing boxes, aligning text, and hunting for stock photos. ALIAS gives you a complete, on-brand month of posts with one click—no design or prompt skills needed.'
    },
    {
      q: 'How much does ALIAS cost?',
      a: 'Our partnership includes custom monthly content, automated multi-platform publishing, and your dedicated Client CRM & digital growth systems tailored to your market.'
    },
    {
      q: 'Do I have to approve posts before they go live?',
      a: 'Yes! You have 100% control. Every month you get a notification to review your calendar. You can approve everything in 2 minutes, tweak any caption, swap an image, or reschedule as you see fit.'
    },
    {
      q: 'Which social media platforms do you support?',
      a: 'ALIAS posts directly to Instagram (Feed posts, Carousels, Stories, and Reels), Facebook Business Pages, LinkedIn, and your Google Business Profile.'
    },
    {
      q: 'How do I get started or book a walkthrough?',
      a: 'You can either reach out via the Connect form below or grab a 15-minute discovery slot directly on our Calendly.'
    }
  ];

  return (
    <section id="faq" className="relative py-14 md:py-24 bg-white">
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column matching screenshot 8 */}
          <div className="lg:col-span-5 text-left">
            <h2 className="text-[28px] md:text-[32px] lg:text-[40px] font-bold tracking-tight text-neutral-900 leading-[1.3]">
              Still have <br />
              questions?
            </h2>
            <p className="text-[16px] md:text-[16px] lg:text-[18px] text-neutral-500 mt-2 sm:mt-4 leading-[1.6] max-w-sm">
              Everything you need to know about ALIAS, how our real estate content studio works, and our guarantees.
            </p>
          </div>

          {/* Right Column Accordion */}
          <div className="lg:col-span-7 divide-y divide-neutral-200 text-left">
            {faqs.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={idx} className="py-3.5 sm:py-5">
                  <button
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    className="w-full flex items-center justify-between text-left gap-3 sm:gap-4 group cursor-pointer"
                  >
                    <span
                      role="heading"
                      aria-level={3}
                      className="text-[16px] sm:text-[18px] leading-[1.4] font-semibold text-neutral-900 group-hover:text-[#FF184C] transition-colors"
                    >
                      {faq.q}
                    </span>
                    <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-neutral-100 flex items-center justify-center shrink-0 text-neutral-600 group-hover:bg-neutral-200 transition-colors">
                      {isOpen ? <Minus size={12} className="sm:w-3.5 sm:h-3.5" /> : <Plus size={12} className="sm:w-3.5 sm:h-3.5" />}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="mt-2.5 pr-8 text-[14px] sm:text-[15px] text-neutral-600 leading-[1.6] font-normal animate-in fade-in duration-200">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
