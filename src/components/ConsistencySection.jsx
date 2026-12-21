import React from 'react';
import {
  MoreHorizontal,
  Grid,
  Film,
  UserCheck,
  Home,
  Search,
  ChevronLeft,
  UserPlus,
  ShoppingBag,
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
          screenClassName="bg-white"
          statusBarClassName="bg-white text-neutral-900"
        >
          <div className="px-3.5 flex-1 flex flex-col justify-between text-left bg-white">
            <div>
              {/* Real Instagram Top Bar */}
              <div className="flex items-center justify-between py-2.5 mt-0.5">
                <ChevronLeft size={20} className="text-neutral-900" />
                <div className="flex items-center gap-1">
                  <span className="text-[14px] font-bold text-neutral-950 tracking-tight">
                    sarah.sells.austin
                  </span>
                  <span className="w-3.5 h-3.5 rounded-full bg-[#0095F6] text-white flex items-center justify-center text-[8px] font-bold">
                    ✓
                  </span>
                </div>
                <MoreHorizontal size={18} className="text-neutral-900" />
              </div>

              {/* Real Instagram Profile Row */}
              <div className="flex items-center gap-4 py-2">
                <div className="relative shrink-0">
                  <div
                    className={`p-[2.5px] rounded-full ${
                      isAfter
                        ? 'bg-gradient-to-tr from-[#FCAF45] via-[#E1306C] to-[#833AB4]'
                        : 'bg-neutral-200'
                    }`}
                  >
                    <img
                      src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=180&q=80"
                      alt="Sarah Mitchell"
                      className="w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-full object-cover border-[2.5px] border-white"
                    />
                  </div>
                </div>

                <div className="flex-1 flex justify-around text-center">
                  <div>
                    <div className="text-[15px] font-bold text-neutral-950 leading-tight">
                      {isAfter ? '148' : '9'}
                    </div>
                    <div className="text-[11px] text-neutral-800">Posts</div>
                  </div>
                  <div>
                    <div className="text-[15px] font-bold text-neutral-950 leading-tight">
                      {isAfter ? '4.8K' : '212'}
                    </div>
                    <div className="text-[11px] text-neutral-800">Followers</div>
                  </div>
                  <div>
                    <div className="text-[15px] font-bold text-neutral-950 leading-tight">
                      {isAfter ? '312' : '180'}
                    </div>
                    <div className="text-[11px] text-neutral-800">Following</div>
                  </div>
                </div>
              </div>

              {/* Real Instagram Bio */}
              {!isAfter ? (
                <div className="space-y-0.5 text-[11px] text-neutral-800 mt-1 mb-2.5 min-h-[82px]">
                  <div className="font-bold text-neutral-950 text-[12px]">SARAH MITCHELL</div>
                  <div className="text-neutral-500 text-[11px]">Real Estate Advisor</div>
                  <div className="text-neutral-800 leading-snug">
                    Austin residential &amp; waterfront specialist 🏡
                  </div>
                  <div className="text-neutral-400 text-[10.5px] pt-1">
                    Last posted 4 months ago
                  </div>
                </div>
              ) : (
                <div className="space-y-0.5 text-[11px] text-neutral-900 mt-1 mb-2.5 leading-snug min-h-[82px]">
                  <div className="font-bold text-neutral-950 text-[12px]">SARAH MITCHELL</div>
                  <div className="text-neutral-500 text-[11px]">Real Estate Advisor</div>
                  <div>
                    luxury homes in Austin • <span className="text-[#00376B]">@alias.estates</span>
                  </div>
                  <div>DM &ldquo;AUSTIN&rdquo; for private tours 👇🏻</div>
                  <div className="text-[#00376B] font-medium">sarahsells.austin/listings</div>
                  <div className="flex items-center gap-1.5 pt-1">
                    <div className="flex -space-x-1.5">
                      <img
                        src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=60&q=80"
                        alt=""
                        className="w-4 h-4 rounded-full object-cover border border-white"
                      />
                      <img
                        src="https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=60&q=80"
                        alt=""
                        className="w-4 h-4 rounded-full object-cover border border-white"
                      />
                    </div>
                    <span className="text-[10.5px] text-neutral-800 truncate">
                      Followed by <span className="font-semibold">austinluxury</span>,{' '}
                      <span className="font-semibold">marcus_re</span> and{' '}
                      <span className="font-semibold">14 others</span>
                    </span>
                  </div>
                </div>
              )}

              {/* Real Instagram Action Buttons */}
              <div className="flex items-center gap-1.5 my-2.5">
                <div
                  className={`flex-1 py-1.5 rounded-lg text-[11.5px] font-semibold text-center ${
                    isAfter ? 'bg-[#0095F6] text-white' : 'bg-[#EFEFEF] text-neutral-950'
                  }`}
                >
                  {isAfter ? 'Follow' : 'Following'}
                </div>
                <div className="flex-1 py-1.5 rounded-lg bg-[#EFEFEF] text-neutral-950 text-[11.5px] font-semibold text-center">
                  Message
                </div>
                <div className="flex-1 py-1.5 rounded-lg bg-[#EFEFEF] text-neutral-950 text-[11.5px] font-semibold text-center">
                  Email
                </div>
                <div className="w-8 py-1.5 rounded-lg bg-[#EFEFEF] text-neutral-950 flex items-center justify-center shrink-0">
                  <UserPlus size={13} />
                </div>
              </div>

              {/* Real Instagram Feed Tabs */}
              <div className="grid grid-cols-3 border-t border-neutral-100 mt-1">
                <div className="py-2 flex justify-center border-b-[1.5px] border-neutral-950 text-neutral-950">
                  <Grid size={16} />
                </div>
                <div className="py-2 flex justify-center text-neutral-400">
                  <Film size={16} />
                </div>
                <div className="py-2 flex justify-center text-neutral-400">
                  <UserCheck size={16} />
                </div>
              </div>

              {/* Real Instagram Edge-to-Edge 3-Column Square Grid */}
              {!isAfter ? (
                <div className="grid grid-cols-3 gap-[1.5px] -mx-3.5 mt-0.5">
                  <div className="aspect-square overflow-hidden bg-neutral-200 relative">
                    <img
                      src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80"
                      alt="post 1"
                      className="w-full h-full object-cover grayscale opacity-60"
                    />
                  </div>
                  <div className="aspect-square overflow-hidden bg-neutral-200 relative">
                    <img
                      src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=200&q=80"
                      alt="post 2"
                      className="w-full h-full object-cover grayscale opacity-60"
                    />
                  </div>
                  <div className="aspect-square overflow-hidden bg-neutral-200 relative">
                    <img
                      src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=200&q=80"
                      alt="post 3"
                      className="w-full h-full object-cover grayscale opacity-60"
                    />
                  </div>
                  {[...Array(6)].map((_, idx) => (
                    <div
                      key={idx}
                      className="aspect-square bg-neutral-100/80 flex items-center justify-center text-neutral-300 text-xs"
                    />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-[1.5px] -mx-3.5 mt-0.5">
                  {AFTER_FEED_POSTS.map((post) => (
                    <div
                      key={post.id}
                      className="aspect-square overflow-hidden bg-neutral-200 relative"
                    >
                      <img
                        src={post.image}
                        alt={post.tag}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-1.5 right-1.5 text-white drop-shadow-sm">
                        <Film size={12} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Real Instagram Bottom Navigation & Home Indicator */}
            <div className="pt-1 pb-2 -mx-3.5 px-3.5 bg-white border-t border-neutral-100">
              <div className="flex items-center justify-around py-1.5 text-neutral-900">
                <Home size={18} />
                <Search size={18} className="text-neutral-700" />
                <Film size={18} className="text-neutral-700" />
                <ShoppingBag size={18} className="text-neutral-700" />
                <div className="w-5 h-5 rounded-full overflow-hidden ring-1 ring-neutral-300">
                  <img
                    src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=60&q=80"
                    alt="profile"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <div className="w-28 h-1 bg-neutral-950 rounded-full mx-auto mt-1 mb-0.5" />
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
