import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  User,
  Lightbulb,
  FileText,
  Share2,
  Image as ImageIcon,
  Video,
  CheckCircle,
  X
} from 'lucide-react';

export default function CalendarSection({ onOpenAudit }) {
  const [selectedPost, setSelectedPost] = useState(null);
  const [activeTab, setActiveTab] = useState('Calendar');

  // Days in October 2026
  const calendarDays = [
    { day: null, date: '' },
    { day: null, date: '' },
    { day: null, date: '' },
    { day: null, date: '' },
    {
      day: 1,
      hasPost: true,
      title: 'October Market Update',
      type: 'Market Report',
      status: 'Posted',
      platform: 'LinkedIn',
      image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=300&q=80',
      caption: 'Austin housing inventory rose 2.4% this month. What this means for serious buyers in Q4.'
    },
    {
      day: 2,
      hasPost: true,
      title: 'A Day in the Life',
      type: 'Reel Vlog',
      status: 'Posted',
      platform: 'Instagram',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
      caption: 'From 7 AM coffee to 6 PM final inspection. Walk with me through 3 client showings.'
    },
    {
      day: 3,
      hasPost: true,
      title: 'Architectural Tour',
      type: 'Luxury Feature',
      status: 'Posted',
      platform: 'Instagram',
      image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=300&q=80',
      caption: 'Double-height ceilings and zero-edge infinity pool in Barton Creek.'
    },
    { day: 4, hasPost: false },
    {
      day: 5,
      hasPost: true,
      title: 'First Offer Checklist',
      type: 'Buyer Guide',
      status: 'Posted',
      platform: 'Instagram',
      image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80',
      caption: 'Before you sign on the dotted line: 4 contingencies you should never waive.'
    },
    {
      day: 6,
      hasPost: true,
      title: 'Neighborhood Spotlight',
      type: 'Local Focus',
      status: 'Posted',
      platform: 'Facebook',
      image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=300&q=80',
      caption: 'The best cafes, schools, and greenbelts in South Congress.'
    },
    {
      day: 7,
      hasPost: true,
      title: 'Behind the Contract',
      type: 'Education',
      status: 'Posted',
      platform: 'LinkedIn',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
      caption: 'Why appraisal gap guarantees are winning bidding wars right now.'
    },
    {
      day: 8,
      hasPost: true,
      title: 'New Listing Alert',
      type: 'Just Listed',
      status: 'Posted',
      platform: 'Instagram',
      image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=300&q=80',
      caption: 'Modern farmhouse perfection in Clarksville. Open house this Saturday 1-4 PM.'
    },
    {
      day: 9,
      hasPost: true,
      title: 'Seller Tip: Lighting',
      type: 'Quick Tip',
      status: 'Posted',
      platform: 'Instagram',
      image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=300&q=80',
      caption: 'Warm 2700K bulbs can make your interior photos feel 2x more welcoming.'
    },
    {
      day: 10,
      hasPost: true,
      title: 'Client Review Story',
      type: 'Social Proof',
      status: 'Posted',
      platform: 'Google Business',
      image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80',
      caption: '"Sarah made buying our first home completely seamless!" — Marcus & Jen'
    },
    { day: 11, hasPost: false },
    {
      day: 12,
      hasPost: true,
      title: 'Sell Like a Local',
      type: 'Infographic',
      status: 'Scheduled',
      platform: 'Instagram',
      image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
      caption: '3 things out-of-state buyers always overlook when relocating to Central Texas.'
    },
    {
      day: 13,
      hasPost: true,
      title: 'Staging vs Vacant',
      type: 'Carousel',
      status: 'Scheduled',
      platform: 'Facebook',
      image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=300&q=80',
      caption: 'Swipe to see the difference professional staging made on days on market.'
    },
    {
      day: 14,
      hasPost: true,
      title: 'Interest Rate Breakdown',
      type: 'Finance Update',
      status: 'Scheduled',
      platform: 'LinkedIn',
      image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=300&q=80',
      caption: 'How a 0.5% rate shift changes your monthly purchasing power.'
    },
    {
      day: 15,
      hasPost: true,
      title: 'Open House Reel',
      type: 'Video Reel',
      status: 'Scheduled',
      platform: 'Instagram',
      image: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=300&q=80',
      caption: 'Come take a 30-second tour of this gourmet chef kitchen.'
    },
    {
      day: 16,
      hasPost: true,
      title: 'Negotiation Tactics',
      type: 'Carousel',
      status: 'Scheduled',
      platform: 'LinkedIn',
      image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80',
      caption: 'How to negotiate repair credits without breaking the escrow agreement.'
    },
    {
      day: 17,
      hasPost: true,
      title: 'Weekend Guide',
      type: 'Lifestyle',
      status: 'Scheduled',
      platform: 'Instagram',
      image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=300&q=80',
      caption: 'Top 5 farmer markets and brunch spots in town this weekend.'
    },
    { day: 18, hasPost: false },
    {
      day: 19,
      hasPost: true,
      title: 'Under Contract!',
      type: 'Milestone',
      status: 'Scheduled',
      platform: 'Instagram',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
      caption: 'Accepted full asking offer after just 5 days on market.'
    },
    {
      day: 20,
      hasPost: true,
      title: 'Down Payment Myth',
      type: 'Education',
      status: 'Scheduled',
      platform: 'Facebook',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
      caption: "Do you really need 20% down? Let's debunk the biggest mortgage myth."
    },
    {
      day: 21,
      hasPost: true,
      title: 'Property Tax Guide',
      type: 'Local Intel',
      status: 'Scheduled',
      platform: 'LinkedIn',
      image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=300&q=80',
      caption: 'How homestead exemptions protect Texas homeowners from sudden spikes.'
    },
    {
      day: 22,
      hasPost: true,
      title: 'Renovation ROI',
      type: 'Seller Guide',
      status: 'Scheduled',
      platform: 'Instagram',
      image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=300&q=80',
      caption: '3 small upgrades that yield 150%+ return before listing.'
    },
    {
      day: 23,
      hasPost: true,
      title: 'Client Closing Day',
      type: 'Story',
      status: 'Scheduled',
      platform: 'Instagram',
      image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80',
      caption: 'Handing over the keys to the Garcia family! Welcome to your dream home.'
    },
    {
      day: 24,
      hasPost: true,
      title: 'Architectural Details',
      type: 'Design',
      status: 'Scheduled',
      platform: 'Google Business',
      image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=300&q=80',
      caption: 'Custom white oak millwork and fluted plaster in our newest exclusive.'
    }
  ];

  const ribbon1 = [
    { title: 'Posts to Facebook', color: 'bg-blue-500' },
    { title: 'Captions written for you', color: 'bg-amber-500' },
    { title: 'Your photos', color: 'bg-rose-500' },
    { title: 'Photo editing', color: 'bg-purple-500' },
    { title: 'Link-in-bio page', color: 'bg-rose-500' },
    { title: 'Carousels', color: 'bg-cyan-500' },
    { title: 'Posts to Instagram', color: 'bg-pink-500' },
    { title: 'Posts to Google Business Profile', color: 'bg-indigo-500' }
  ];

  const ribbon2 = [
    { title: 'In your brand colors', color: 'bg-purple-400' },
    { title: 'Music for your reels', color: 'bg-yellow-400' },
    { title: 'Tailored to your market', color: 'bg-blue-400' },
    { title: 'Your videos', color: 'bg-emerald-400' },
    { title: 'Video tours', color: 'bg-rose-400' },
    { title: 'Lead magnet guides', color: 'bg-amber-400' },
    { title: 'Reels', color: 'bg-cyan-400' },
    { title: 'Local market stats', color: 'bg-indigo-400' }
  ];

  return (
    <section id="features" className="relative py-28 bg-[#0b0c10] text-white overflow-hidden rounded-[40px] md:rounded-[56px] mx-2 sm:mx-4 my-8">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-r from-[#FF184C]/20 via-emerald-400/15 to-rose-400/20 blur-[120px] pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 text-center relative z-10">
        <h2 className="text-[28px] md:text-[32px] lg:text-[40px] leading-[1.3] font-bold tracking-tight text-white mb-3 sm:mb-4 px-1">
          Open ALIAS. Your <br className="sm:hidden" />
          month is already there
        </h2>

        <p className="text-[16px] md:text-[16px] lg:text-[18px] leading-[1.6] text-neutral-400 max-w-2xl mx-auto mb-8 sm:mb-14 font-normal px-2">
          Your calendar fills up with posts tailored to your business, your market and your brand.
          Keep what you like, edit if you want, approve. ALIAS handles the posting.
        </p>

        {/* Calendar Dashboard Showcase Container */}
        <div className="max-w-5xl mx-auto rounded-2xl sm:rounded-3xl bg-[#12141c] border border-white/10 shadow-[0_30px_90px_rgba(0,0,0,0.6)] overflow-hidden text-left flex flex-col md:flex-row min-h-[480px] sm:min-h-[580px]">
          <div className="w-full md:w-56 bg-[#0e1017] p-4 sm:p-5 border-b md:border-b-0 md:border-r border-white/5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between md:justify-start gap-2 mb-4 md:mb-8">
                <img
                  src="/assets/alias-logo-light.png"
                  alt="ALIAS"
                  className="h-5 sm:h-6 w-auto"
                />
                <span className="md:hidden text-[10px] text-neutral-400 bg-white/5 px-2.5 py-1 rounded-full">
                  October 2026
                </span>
              </div>

              <nav className="flex flex-row md:flex-col gap-1.5 text-xs overflow-x-auto no-scrollbar pb-2 md:pb-0">
                {[
                  { name: 'My profile', icon: User },
                  { name: 'Post ideas', icon: Lightbulb },
                  { name: 'Calendar', icon: CalendarIcon },
                  { name: 'My content', icon: FileText },
                  { name: 'My accounts', icon: Share2 },
                  { name: 'Photo editing', icon: ImageIcon },
                  { name: 'Video tours', icon: Video }
                ].map((item) => {
                  const isActive = activeTab === item.name;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.name}
                      onClick={() => setActiveTab(item.name)}
                      className={`flex items-center gap-2 px-3 py-1.5 sm:py-2 rounded-xl text-left transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-white/10 text-white font-semibold'
                          : 'text-neutral-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <Icon size={14} className={isActive ? 'text-white' : 'text-neutral-400'} />
                      <span>{item.name}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="pt-3 md:pt-4 border-t border-white/5 hidden sm:flex items-center gap-2.5 mt-4 md:mt-6">
              <img
                src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=100&q=80"
                alt="Sarah Mitchell"
                className="w-8 h-8 rounded-full object-cover ring-1 ring-white/20"
              />
              <div className="truncate">
                <div className="text-xs font-semibold text-white truncate">Sarah Mitchell</div>
                <div className="text-[10px] text-neutral-400">Austin, TX</div>
              </div>
            </div>
          </div>

          <div className="flex-1 bg-white p-3.5 sm:p-6 text-neutral-900 flex flex-col justify-between overflow-x-auto">
            <div>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 sm:pb-5 border-b border-neutral-100">
                <div>
                  <h2 className="text-[28px] md:text-[32px] lg:text-[40px] leading-[1.3] font-bold text-neutral-900">October 2026</h2>
                  <p className="text-[14px] leading-[1.4] text-neutral-500 flex items-center gap-1.5 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
                    <span>27 posts scheduled • auto-publishing on</span>
                  </p>
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button className="flex-1 sm:flex-initial px-3 py-1.5 rounded-full text-[14px] leading-[1.4] font-medium text-neutral-600 bg-neutral-100 hover:bg-neutral-200 transition-colors">
                    All set
                  </button>
                  <button
                    onClick={() => onOpenAudit('calendar')}
                    className="flex-1 sm:flex-initial px-4 py-1.5 rounded-full text-[14px] leading-[1.4] font-bold text-white bg-[#FF184C] hover:bg-[#E01442] shadow-sm shadow-[#FF184C]/25 transition-all cursor-pointer whitespace-nowrap text-center"
                  >
                    Approve the month
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto no-scrollbar pt-2 pb-1">
                <div className="min-w-[460px] sm:min-w-0">
                  <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center text-[10px] sm:text-xs font-semibold text-neutral-400 py-2 sm:py-3">
                    <div>Sun</div>
                    <div>Mon</div>
                    <div>Tue</div>
                    <div>Wed</div>
                    <div>Thu</div>
                    <div>Fri</div>
                    <div>Sat</div>
                  </div>

                  <div className="grid grid-cols-7 gap-1 sm:gap-2">
                    {calendarDays.map((slot, i) => {
                      if (!slot.day) {
                        return (
                          <div
                            key={`empty-${i}`}
                            className="aspect-[4/5] rounded-xl bg-neutral-50/50 border border-neutral-100/40 opacity-40"
                          />
                        );
                      }

                      return (
                        <div
                          key={`day-${slot.day}`}
                          onClick={() => slot.hasPost && setSelectedPost(slot)}
                          className={`aspect-[4/5] rounded-xl p-1 sm:p-1.5 flex flex-col justify-between border transition-all relative overflow-hidden ${
                            slot.hasPost
                              ? 'bg-neutral-50 border-neutral-200/80 hover:border-neutral-900 hover:shadow-md cursor-pointer group'
                              : 'bg-white border-neutral-100 text-neutral-300'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[10px] font-semibold text-neutral-500">
                            <span>{slot.day}</span>
                            {slot.hasPost && (
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  slot.status === 'Posted' ? 'bg-rose-500' : 'bg-blue-500'
                                }`}
                              />
                            )}
                          </div>

                          {slot.hasPost ? (
                            <div className="w-full h-full my-0.5 rounded-lg overflow-hidden relative">
                              <img
                                src={slot.image}
                                alt={slot.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                              <div className="absolute inset-0 bg-black/30 flex items-end p-1">
                                <span className="text-[8px] font-bold text-white line-clamp-1 leading-tight">
                                  {slot.title}
                                </span>
                              </div>
                            </div>
                          ) : (
                            <div className="flex-1 flex items-center justify-center text-[10px] text-neutral-300 font-light">
                              Rest day
                            </div>
                          )}

                          {slot.hasPost && (
                            <div className="flex items-center justify-between text-[8px] font-medium text-neutral-500 mt-0.5">
                              <span className="truncate">{slot.platform}</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {selectedPost && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 text-neutral-900 text-left shadow-2xl relative animate-in fade-in zoom-in duration-200">
              <button
                onClick={() => setSelectedPost(null)}
                className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-neutral-100 text-neutral-500 cursor-pointer"
              >
                <X size={18} />
              </button>

              <div className="flex items-center gap-2 mb-3">
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-700">
                  {selectedPost.type}
                </span>
                <span className="text-xs text-neutral-500">October {selectedPost.day}, 2026</span>
              </div>

              <h2 className="text-[28px] md:text-[32px] lg:text-[40px] leading-[1.3] font-bold text-neutral-900 mb-2">{selectedPost.title}</h2>

              <div className="aspect-video rounded-xl overflow-hidden mb-4 relative">
                <img
                  src={selectedPost.image}
                  alt={selectedPost.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="bg-neutral-50 rounded-xl p-3 border border-neutral-200 mb-4 text-[14px] leading-[1.4] text-neutral-700 font-mono">
                {selectedPost.caption}
              </div>

              <div className="flex items-center justify-between text-[14px] leading-[1.4]">
                <div className="flex items-center gap-1.5 text-[#FF184C] font-medium">
                  <CheckCircle size={14} />
                  <span>Approved for {selectedPost.platform}</span>
                </div>
                <button
                  onClick={() => setSelectedPost(null)}
                  className="px-4 py-1.5 rounded-full bg-neutral-900 text-white font-medium hover:bg-black"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mt-20">
          <div className="text-[14px] leading-[1.4] font-semibold tracking-wider uppercase text-neutral-400 mb-6">
            Everything included
          </div>

          <div className="space-y-3 overflow-hidden select-none">
            <div className="flex overflow-hidden">
              <div className="animate-marquee-left flex gap-3 py-1">
                {[...ribbon1, ...ribbon1].map((item, idx) => (
                  <div
                    key={`r1-${idx}`}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-[14px] leading-[1.4] text-neutral-300 font-medium whitespace-nowrap backdrop-blur-sm hover:border-white/20 transition-colors"
                  >
                    <span className={`w-2 h-2 rounded-full ${item.color}`} />
                    <span>{item.title}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex overflow-hidden">
              <div className="animate-marquee-right flex gap-3 py-1">
                {[...ribbon2, ...ribbon2].map((item, idx) => (
                  <div
                    key={`r2-${idx}`}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-[14px] leading-[1.4] text-neutral-300 font-medium whitespace-nowrap backdrop-blur-sm hover:border-white/20 transition-colors"
                  >
                    <span className={`w-2 h-2 rounded-full ${item.color}`} />
                    <span>{item.title}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
