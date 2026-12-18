import React from 'react';
import {
  Clock,
  MoreHorizontal,
  Grid,
  Film,
  UserCheck,
  Home,
  Search,
  PlusSquare,
  ChevronDown,
  Bell,
  TrendingUp
} from 'lucide-react';
import IPhone18ProMaxFrame from './IPhone18ProMaxFrame';

const AFTER_FEED_POSTS = [
  {
    id: 1,
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=300&q=80',
    tag: 'JUST LISTED',
    views: '14.2K'
  },
  {
    id: 2,
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=300&q=80',
    tag: 'MARKET INTEL',
    views: '9.8K'
  },
  {
    id: 3,
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
    tag: 'REEL',
    views: '42.6K'
  },
  {
    id: 4,
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=300&q=80',
    tag: 'SOLD $1.8M',
    views: '11.4K'
  },
  {
    id: 5,
    image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=300&q=80',
    tag: 'BUYER GUIDE',
    views: '8.7K'
  },
  {
    id: 6,
    image: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=300&q=80',
    tag: 'TOUR',
    views: '27.1K'
  },
  {
    id: 7,
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=300&q=80',
    tag: 'AUSTIN',
    views: '6.9K'
  },
  {
    id: 8,
    image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80',
    tag: 'TIPS',
    views: '15.3K'
  },
  {
    id: 9,
    image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80',
    tag: 'REVIEW',
    views: '12.0K'
  }
];

function IPhoneMockup({ variant }) {
  const isAfter = variant === 'after';

  return (
    <div className="flex flex-col items-center">
      {/* Static Label above phone */}
      <div className="mb-4">
        <span
          className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[13px] font-bold tracking-wide uppercase border ${
            isAfter
              ? 'bg-[#FF184C] text-white border-[#FF184C] shadow-md shadow-[#FF184C]/25'
              : 'bg-neutral-900 text-white border-neutral-800 shadow-sm'
          }`}
        >
          <span>{isAfter ? 'After ALIAS' : 'Before ALIAS'}</span>
          {isAfter && (
            <span className="px-1.5 py-0.5 rounded-full bg-white/20 text-[10px] font-extrabold">
              +420% Reach
            </span>
          )}
        </span>
      </div>

      {/* iPhone 18 Pro Max Frame */}
      <div className="relative group w-full max-w-[330px] sm:max-w-[345px] flex justify-center">
        <IPhone18ProMaxFrame
          className="w-[300px] sm:w-[335px] h-[700px] sm:h-[755px]"
          screenClassName="bg-[#fafafa]"
          statusBarClassName="bg-[#fafafa] text-neutral-900"
        >
          <div className="px-3.5 flex-1 flex flex-col justify-between text-left">
            <div>
              {/* Instagram Header */}
              <div className="flex items-center justify-between py-2 border-b border-neutral-200/60 mt-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[13px] font-bold text-neutral-950 tracking-tight">
                      sarah.sells.austin
                    </span>
                    <span className="w-3.5 h-3.5 rounded-full bg-blue-500 text-white flex items-center justify-center text-[9px] font-bold shadow-xs">
                      ✓
                    </span>
                    <ChevronDown size={13} className="text-neutral-500" />
                  </div>
                  <div className="flex items-center gap-3 text-neutral-700">
                    <Bell size={15} />
                    <MoreHorizontal size={15} />
                  </div>
                </div>

                {/* Profile Info */}
                <div className="flex items-center gap-3 py-3">
                  <div className="relative">
                    <div
                      className={`p-0.5 rounded-full ${
                        isAfter
                          ? 'bg-gradient-to-tr from-[#FF184C] via-rose-500 to-amber-400'
                          : 'bg-neutral-300'
                      }`}
                    >
                      <img
                        src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=180&q=80"
                        alt="Sarah Mitchell"
                        className="w-12 h-12 sm:w-13 sm:h-13 rounded-full object-cover border-2 border-white"
                      />
                    </div>
                  </div>

                  <div className="flex-1 flex justify-around text-center">
                    <div>
                      <div className="text-[14px] font-black text-neutral-950">
                        {isAfter ? '148' : '9'}
                      </div>
                      <div className="text-[10px] text-neutral-400 font-medium">posts</div>
                    </div>
                    <div>
                      <div className="text-[14px] font-black text-neutral-950">
                        {isAfter ? '4.8K' : '212'}
                      </div>
                      <div className="text-[10px] text-neutral-400 font-medium">followers</div>
                    </div>
                    <div>
                      <div className="text-[14px] font-black text-neutral-950">
                        {isAfter ? '312' : '180'}
                      </div>
                      <div className="text-[10px] text-neutral-400 font-medium">following</div>
                    </div>
                  </div>
                </div>

                {/* Bio Details */}
                {!isAfter ? (
                  <div className="space-y-0.5 text-[11px] text-neutral-700 mb-2 min-h-[86px]">
                    <div className="font-bold text-neutral-950">Sarah Mitchell</div>
                    <div className="text-neutral-500 text-[10px]">Real estate advisor • Austin, TX</div>
                    <div className="text-neutral-600 text-[10.5px] leading-tight">
                      Luxury residential &amp; waterfront specialist 🏡
                    </div>
                  </div>
                ) : (
                  <div className="space-y-0.5 text-[10.5px] text-neutral-800 mb-2 leading-snug min-h-[86px]">
                    <div className="font-bold text-neutral-950 text-[11px]">
                      Sarah Mitchell | Austin Luxury Real Estate
                    </div>
                    <div className="text-neutral-500 text-[9.5px] font-medium">Real Estate Advisor</div>
                    <div>✨ Helping buyers &amp; sellers win in Austin</div>
                    <div>🏆 $45M+ Closed • Lake Austin &amp; Westlake</div>
                    <div>📩 DM &ldquo;AUSTIN&rdquo; for off-market homes</div>
                    <div className="text-[#00376B] font-semibold">🔗 sarahsells.austin/listings</div>
                  </div>
                )}

                {/* Status Alert Pill */}
                {!isAfter ? (
                  <div className="my-2 p-2.5 rounded-2xl bg-gradient-to-r from-rose-50 to-rose-100/70 border border-rose-200/80 text-rose-700 flex items-center justify-between shadow-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-xl bg-[#FF184C] text-white flex items-center justify-center shrink-0 shadow-xs">
                        <Clock size={12} />
                      </div>
                      <div>
                        <div className="text-[10.5px] font-bold text-rose-950 leading-none">
                          Last post: 4 months ago
                        </div>
                        <div className="text-[9px] text-rose-600 mt-0.5 font-medium">
                          Algorithm visibility: -84%
                        </div>
                      </div>
                    </div>
                    <span className="text-[8.5px] px-2 py-0.5 rounded-full bg-rose-200/80 font-bold text-[#FF184C] uppercase tracking-wider">
                      Dormant
                    </span>
                  </div>
                ) : (
                  <div className="my-2 p-2.5 rounded-2xl bg-gradient-to-r from-emerald-50 to-emerald-100/70 border border-emerald-200/90 text-emerald-800 flex items-center justify-between shadow-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                        <TrendingUp size={12} />
                      </div>
                      <div>
                        <div className="text-[10.5px] font-bold text-emerald-950 leading-none">
                          Last post: 2 hours ago
                        </div>
                        <div className="text-[9px] text-emerald-700 mt-0.5 font-medium">
                          Monthly reach: +420% • 14 DMs
                        </div>
                      </div>
                    </div>
                    <span className="text-[8.5px] px-2 py-0.5 rounded-full bg-emerald-200/90 font-bold text-emerald-900 uppercase tracking-wider">
                      Active
                    </span>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-2 my-2">
                  <div
                    className={`py-1 rounded-lg text-[11px] font-semibold text-center ${
                      isAfter ? 'bg-[#FF184C] text-white' : 'bg-neutral-100 text-neutral-900'
                    }`}
                  >
                    {isAfter ? 'Follow' : 'Following'}
                  </div>
                  <div className="py-1 rounded-lg bg-neutral-100 text-neutral-900 text-[11px] font-semibold text-center">
                    Message
                  </div>
                </div>

                {/* Story Highlights */}
                <div className="flex items-center gap-3 py-1 overflow-x-hidden">
                  {[
                    { emoji: '🏡', label: 'Listings' },
                    { emoji: '📍', label: 'Austin' },
                    { emoji: '⭐', label: 'Reviews' },
                    { emoji: '🔑', label: 'Sold' }
                  ].map((hl) => (
                    <div key={hl.label} className="flex flex-col items-center gap-1">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center ${
                          isAfter
                            ? 'border-2 border-[#FF184C] bg-rose-50/60'
                            : 'border border-dashed border-neutral-300 bg-neutral-100/70 text-neutral-400'
                        }`}
                      >
                        <span className="text-xs">{hl.emoji}</span>
                      </div>
                      <span className="text-[8.5px] text-neutral-500 font-medium">{hl.label}</span>
                    </div>
                  ))}
                </div>

                {/* Feed Tab Bar */}
                <div className="grid grid-cols-3 border-t border-neutral-200/80 mt-1">
                  <div className="py-1.5 flex justify-center border-b-2 border-neutral-900 text-neutral-900">
                    <Grid size={14} />
                  </div>
                  <div className="py-1.5 flex justify-center text-neutral-400">
                    <Film size={14} />
                  </div>
                  <div className="py-1.5 flex justify-center text-neutral-400">
                    <UserCheck size={14} />
                  </div>
                </div>

                {/* Feed Grid */}
                {!isAfter ? (
                  <div className="grid grid-cols-3 gap-1.5 mt-1.5">
                    <div className="aspect-square rounded-xl overflow-hidden bg-neutral-200 relative shadow-inner">
                      <img
                        src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80"
                        alt="post 1"
                        className="w-full h-full object-cover grayscale opacity-65"
                      />
                      <div className="absolute inset-0 bg-neutral-900/15" />
                    </div>
                    <div className="aspect-square rounded-xl overflow-hidden bg-neutral-200 relative shadow-inner">
                      <img
                        src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=200&q=80"
                        alt="post 2"
                        className="w-full h-full object-cover grayscale opacity-65"
                      />
                      <div className="absolute inset-0 bg-neutral-900/15" />
                    </div>
                    <div className="aspect-square rounded-xl overflow-hidden bg-neutral-200 relative shadow-inner">
                      <img
                        src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=200&q=80"
                        alt="post 3"
                        className="w-full h-full object-cover grayscale opacity-65"
                      />
                      <div className="absolute inset-0 bg-neutral-900/15" />
                    </div>
                    {[...Array(6)].map((_, idx) => (
                      <div
                        key={idx}
                        className={`aspect-square rounded-xl border border-dashed flex items-center justify-center text-neutral-300 text-xs ${
                          idx < 3
                            ? 'bg-neutral-100/80 border-neutral-300'
                            : 'bg-neutral-100/60 border-neutral-200/90'
                        }`}
                      >
                        +
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-1.5 mt-1.5">
                    {AFTER_FEED_POSTS.map((post) => (
                      <div
                        key={post.id}
                        className="aspect-square rounded-xl overflow-hidden bg-neutral-200 relative shadow-sm"
                      >
                        <img
                          src={post.image}
                          alt={post.tag}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                        <span className="absolute top-1 left-1 px-1 py-0.5 rounded bg-black/55 backdrop-blur-xs text-[6px] font-bold text-white tracking-wider">
                          {post.tag}
                        </span>
                        <span className="absolute bottom-1 right-1 text-[7px] font-bold text-white/95">
                          ▶ {post.views}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Bottom Navigation & Home Indicator */}
              <div className="pt-2 pb-2">
                <div className="flex items-center justify-around py-1.5 border-t border-neutral-200/70 text-neutral-700">
                  <Home size={16} className="text-neutral-900" />
                  <Search size={16} className="text-neutral-400" />
                  <PlusSquare size={16} className="text-neutral-400" />
                  <Film size={16} className="text-neutral-400" />
                  <div className="w-5 h-5 rounded-full overflow-hidden border border-neutral-300">
                    <img
                      src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=60&q=80"
                      alt="profile"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className="w-28 h-1 bg-neutral-900 rounded-full mx-auto mt-1 mb-0.5" />
              </div>
          </div>
        </IPhone18ProMaxFrame>
      </div>
    </div>
  );
}

export default function ConsistencySection() {
  return (
    <section className="relative pt-14 pb-14 md:pt-24 md:pb-24 overflow-hidden bg-white">
      <div className="max-w-6xl mx-auto px-4 text-center">
        {/* Main Section Heading */}
        <h2 className="text-[28px] md:text-[32px] lg:text-[40px] font-bold tracking-tight text-neutral-900 max-w-3xl mx-auto mb-3 sm:mb-5 leading-[1.3] px-1">
          Staying consistent on social media shouldn’t become a second job
        </h2>

        {/* Subtitle */}
        <p className="text-[16px] md:text-[16px] lg:text-[18px] text-neutral-600 max-w-xl mx-auto mb-8 sm:mb-14 leading-[1.6] font-normal px-2">
          Between showings, listing appointments, calls and closings, social media always comes last.
          Compare your feed <span className="font-playfair italic font-bold text-[#FF184C]">before</span> &amp;{' '}
          <span className="font-playfair italic font-bold text-[#FF184C]">after</span> ALIAS.
        </p>

        {/* Side-by-Side Before & After Phones */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-12 items-start justify-center max-w-4xl mx-auto">
          <IPhoneMockup variant="before" />
          <IPhoneMockup variant="after" />
        </div>
      </div>
    </section>
  );
}
