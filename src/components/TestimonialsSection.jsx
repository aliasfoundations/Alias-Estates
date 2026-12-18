import React from 'react';
import {
  CheckCheck,
  BadgeCheck,
  ChevronLeft,
  Phone,
  Video,
  Plus,
  Camera,
  Mic
} from 'lucide-react';
import { InstagramIcon } from './BrandIcons';
import IPhone18ProMaxFrame from './IPhone18ProMaxFrame';

const CHAT_TESTIMONIALS = [
  {
    id: 'wa-1',
    platform: 'whatsapp',
    name: 'Gregory M.',
    handle: 'Broker / Owner • Austin Hill Country',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=150&q=80',
    time: '10:42 AM',
    incomingMsg:
      'Quick update — we just signed our 3rd listing in 6 weeks directly from the neighborhood market carousels you guys built.',
    followUpMsg:
      'Sellers literally brought up our Instagram in the listing presentation. Best ROI we’ve had all year.',
    replyMsg: 'Huge congrats Gregory! $3.4M in 6 weeks is unreal 🔥',
    proofLabel: 'VERIFIED RESULT',
    proofTitle: '3 Listings Signed • $3.4M Volume',
    proofSub: '6 weeks from launch • Austin, TX'
  },
  {
    id: 'ig-1',
    platform: 'instagram',
    name: 'Mathilde R.',
    handle: '@mathilde.miami.realty',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80',
    time: '2h ago',
    incomingMsg:
      'OMG!! That South Beach price-breakdown reel you edited hit 1.1M views overnight 😭',
    followUpMsg: 'I woke up to 19 DMs asking for buyer consultations.',
    replyMsg: 'Love to see it Mathilde! Sending your next 4 scripts tonight.',
    reaction: '❤️',
    proofLabel: 'IG INSIGHTS PROOF',
    proofTitle: '1.1M Reel Views • 19 Buyer DMs',
    proofSub: 'Achieved in 45 days • Zero ad spend'
  },
  {
    id: 'wa-2',
    platform: 'whatsapp',
    name: 'Sarah Mitchell',
    handle: 'Luxury Advisor • Austin, TX',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&q=80',
    time: '4:15 PM',
    incomingMsg:
      'I hadn’t posted in 4 months before starting ALIAS. Now my calendar is approved in 2 minutes a week.',
    followUpMsg: 'Two waterfront sellers reached out from my Google & IG feed this week alone!',
    replyMsg: 'Consistent presence pays off fast! Happy for you Sarah 🙌',
    proofLabel: 'VERIFIED RESULT',
    proofTitle: '5 Luxury Listings Landed',
    proofSub: 'Only 2 hrs/mo spent reviewing'
  },
  {
    id: 'ig-2',
    platform: 'instagram',
    name: 'Marcus Vance',
    handle: '@marcusvance.estates',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    time: 'Yesterday',
    incomingMsg:
      'Engagement jumped 420% this month. Just toured a $2.8M property and the client said:',
    followUpMsg: '"I’ve been watching your market breakdown posts all month."',
    replyMsg: 'That’s the exact authority effect we build for 🔥',
    reaction: '🔥',
    proofLabel: 'IG INSIGHTS PROOF',
    proofTitle: '+420% Engagement • 12 Days to Lead',
    proofSub: 'Beverly Hills, CA'
  },
  {
    id: 'wa-3',
    platform: 'whatsapp',
    name: 'Claire T.',
    handle: 'Residential Specialist • Denver',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    time: '11:08 AM',
    incomingMsg: 'Used to burn 8+ hours a week inside Canva with zero inquiries.',
    followUpMsg:
      'Last week a relocation buyer found my carousel, saved 3 posts, and booked a tour.',
    replyMsg: '30 hours/month back in your pocket & a new buyer tour!',
    proofLabel: 'VERIFIED RESULT',
    proofTitle: '380% More Profile Visits',
    proofSub: '30 hrs/mo saved on content'
  },
  {
    id: 'ig-3',
    platform: 'instagram',
    name: 'Elena Brooks',
    handle: '@elena.scottsdale.homes',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80',
    time: '5h ago',
    incomingMsg:
      'Just wrapped a listing appointment in Scottsdale — they literally told me they picked me over 2 other agents because of my neighborhood Reels!',
    followUpMsg: 'Closing on a $1.45M home next month from that one post 🙌',
    replyMsg: 'Authority on social = easiest listing appointments ever 🔥',
    reaction: '🙌',
    proofLabel: 'IG INSIGHTS PROOF',
    proofTitle: '$1.45M Listing Won',
    proofSub: 'Scottsdale, AZ'
  },
  {
    id: 'wa-4',
    platform: 'whatsapp',
    name: 'Daniel Cho',
    handle: 'Team Lead • Seattle Metro',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80',
    time: 'Yesterday',
    incomingMsg:
      'Our whole 4-agent team switched to ALIAS last month. Every Google Business Profile and LinkedIn post goes out like clockwork now.',
    followUpMsg: 'Already booked 6 inbound seller consultations from Google & IG.',
    replyMsg: 'Love hearing that Daniel — scaling consistency across the team!',
    proofLabel: 'VERIFIED RESULT',
    proofTitle: '6 Seller Consults Booked',
    proofSub: 'Seattle, WA'
  }
];

export default function TestimonialsSection() {
  const marqueeItems = [...CHAT_TESTIMONIALS, ...CHAT_TESTIMONIALS];

  return (
    <section id="testimonials" className="relative py-14 md:py-24 bg-white overflow-hidden">
      <style>{`
        @keyframes testimonialMarqueeLeft {
          0% {
            transform: translateX(0%);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .animate-testimonial-marquee {
          display: flex;
          width: max-content;
          animation: testimonialMarqueeLeft 46s linear infinite;
          will-change: transform;
        }
        .animate-testimonial-marquee:hover {
          animation-play-state: paused;
        }
      `}</style>

      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-100 border border-neutral-200 text-[14px] leading-[1.4] font-semibold text-neutral-700 mb-5">
            <span>Real client proof</span>
          </div>

          <h2 className="text-[28px] md:text-[32px] lg:text-[40px] font-bold tracking-tight text-neutral-900 mb-2.5 sm:mb-3 leading-[1.3] px-1">
            Post <span className="font-playfair italic font-bold text-[#FF184C]">consistently</span>,{' '}
            <br className="sm:hidden" />
            and people <span className="font-playfair italic font-bold text-[#FF184C]">notice</span>
          </h2>

          <p className="text-[16px] md:text-[16px] lg:text-[18px] text-neutral-600 max-w-xl mx-auto leading-[1.6] font-normal px-2">
            Unfiltered WhatsApp &amp; Instagram DM screenshots from realtors turning content into closed deals.
          </p>
        </div>
      </div>

      {/* Full-Bleed Horizontal Marquee of iPhone 18 Pro Max Mockups */}
      <div className="relative w-full overflow-hidden py-6">
        <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-10 sm:w-24 bg-gradient-to-r from-white to-transparent z-20" />
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-10 sm:w-24 bg-gradient-to-l from-white to-transparent z-20" />

        <div className="animate-testimonial-marquee flex gap-6 sm:gap-7 items-stretch px-4">
          {marqueeItems.map((item, idx) => {
            const isWA = item.platform === 'whatsapp';

            return (
              <IPhone18ProMaxFrame
                key={`${item.id}-${idx}`}
                className="shrink-0 w-[250px] sm:w-[275px] h-[520px] sm:h-[565px] transition-transform duration-300 hover:-translate-y-1"
                screenClassName={isWA ? 'bg-[#EFEAE2]' : 'bg-white'}
                statusBarClassName={isWA ? 'bg-[#075E54] text-white' : 'bg-white text-neutral-900'}
              >
                {/* Top App Header + Chat Bubbles */}
                <div className="flex-1 flex flex-col text-left">
                  <div
                    className={`px-4 pb-2.5 pt-1 ${
                      isWA
                        ? 'bg-[#075E54] text-white'
                        : 'bg-white text-neutral-950 border-b border-neutral-200/80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <ChevronLeft size={18} className="shrink-0 opacity-80" />
                        <div
                          className={`rounded-full shrink-0 ${
                            !isWA
                              ? 'p-0.5 bg-gradient-to-tr from-amber-400 via-rose-500 to-purple-600'
                              : ''
                          }`}
                        >
                          <img
                            src={item.avatar}
                            alt={item.name}
                            className="w-8 h-8 rounded-full object-cover border border-white/40"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[13px] font-bold leading-tight flex items-center gap-1 truncate">
                            <span className="truncate">{item.name}</span>
                            {!isWA && <BadgeCheck size={13} className="text-blue-500 shrink-0" />}
                          </div>
                          <div
                            className={`text-[10px] leading-tight truncate ${
                              isWA ? 'text-emerald-100/90' : 'text-neutral-500'
                            }`}
                          >
                            {item.handle}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0 opacity-85">
                        {isWA ? (
                          <>
                            <Video size={15} />
                            <Phone size={14} />
                          </>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-[#FF184C] text-[9.5px] font-bold uppercase tracking-wider">
                            <InstagramIcon size={10} />
                            DM
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Date Divider */}
                  <div className="flex justify-center pt-3 pb-1">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                        isWA ? 'bg-white/80 text-neutral-600 shadow-2xs' : 'bg-neutral-100 text-neutral-500'
                      }`}
                    >
                      {isWA ? 'Today • Encrypted Chat' : 'Instagram Direct'}
                    </span>
                  </div>

                  {/* Chat Conversation Bubbles */}
                  <div className="px-3 py-2 space-y-2">
                    <div className="flex flex-col items-start">
                      <div
                        className={`max-w-[90%] rounded-2xl px-3 py-2 text-[11.5px] leading-[1.4] shadow-xs ${
                          isWA
                            ? 'bg-white text-neutral-900 rounded-tl-xs'
                            : 'bg-neutral-100 text-neutral-900 rounded-bl-xs'
                        }`}
                      >
                        <p>{item.incomingMsg}</p>
                      </div>
                    </div>

                    <div className="flex flex-col items-start">
                      <div
                        className={`relative max-w-[90%] rounded-2xl px-3 py-2 text-[11.5px] leading-[1.4] shadow-xs ${
                          isWA
                            ? 'bg-white text-neutral-900 rounded-tl-xs'
                            : 'bg-neutral-100 text-neutral-900 rounded-bl-xs'
                        }`}
                      >
                        <p>{item.followUpMsg}</p>
                        <div className="flex items-center justify-end mt-0.5 text-[9px] text-neutral-400">
                          <span>{item.time}</span>
                        </div>

                        {!isWA && item.reaction && (
                          <span className="absolute -bottom-2.5 left-3 px-1.5 py-0.5 rounded-full bg-white border border-neutral-200 shadow-xs text-[10px]">
                            {item.reaction}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-end pt-0.5">
                      <div
                        className={`max-w-[85%] rounded-2xl px-3 py-2 text-[11.5px] leading-[1.35] shadow-xs ${
                          isWA
                            ? 'bg-[#D9FDD3] text-neutral-900 rounded-tr-xs'
                            : 'bg-gradient-to-r from-[#FF184C] to-[#E11D48] text-white rounded-br-xs'
                        }`}
                      >
                        <p>{item.replyMsg}</p>
                        {isWA && (
                          <div className="flex items-center justify-end gap-1 mt-0.5 text-[9px] text-neutral-500">
                            <span>Read</span>
                            <CheckCheck size={11} className="text-sky-500" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Composer + iOS Home Indicator */}
                <div className="px-3.5 pb-2 pt-1.5 bg-white/95 border-t border-neutral-200/70 shrink-0">
                  <div className="flex items-center gap-2 mb-2">
                    <Plus size={16} className="text-neutral-500 shrink-0" />
                    <div className="flex-1 rounded-full bg-neutral-100 border border-neutral-200/80 px-3 py-1.5 text-[11px] text-neutral-400 text-left">
                      Message...
                    </div>
                    <Camera size={15} className="text-neutral-500 shrink-0" />
                    <Mic size={15} className="text-neutral-500 shrink-0" />
                  </div>
                  <div className="w-28 h-1 bg-neutral-900 rounded-full mx-auto" />
                </div>
              </IPhone18ProMaxFrame>
            );
          })}
        </div>
      </div>
    </section>
  );
}
