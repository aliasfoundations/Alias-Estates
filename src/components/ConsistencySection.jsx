import React from 'react';
import { 
  Clock, 
  AlertCircle, 
  Sparkles, 
  Calendar, 
  PenTool, 
  Wifi, 
  Battery, 
  MoreHorizontal, 
  TrendingDown, 
  BellOff, 
  AlertTriangle,
  Grid,
  Film,
  UserCheck,
  Home,
  Search,
  PlusSquare,
  ChevronDown,
  Bell
} from 'lucide-react';

export default function ConsistencySection() {
  const diagonalDotGridCardStyle = {
    backgroundImage: `url("data:image/svg+xml,%3Csvg width='24' height='24' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='6' cy='6' r='1.35' fill='%2394a3b8' fill-opacity='0.7'/%3E%3Ccircle cx='18' cy='18' r='1.35' fill='%2394a3b8' fill-opacity='0.7'/%3E%3C/svg%3E")`,
    backgroundSize: '24px 24px'
  };

  const sectionDiagonalDotGridStyle = {
    backgroundImage: `url("data:image/svg+xml,%3Csvg width='32' height='32' viewBox='0 0 32 32' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='8' cy='8' r='1.5' fill='%2394a3b8' fill-opacity='0.4'/%3E%3Ccircle cx='24' cy='24' r='1.5' fill='%2394a3b8' fill-opacity='0.4'/%3E%3C/svg%3E")`,
    backgroundSize: '32px 32px'
  };

  return (
    <section className="relative pt-24 pb-36 overflow-hidden bg-gradient-to-b from-white via-neutral-50/70 to-neutral-100">
      <div className="max-w-6xl mx-auto px-4 text-center">
        {/* Main Section Heading */}
        <h2 className="text-[28px] md:text-[32px] lg:text-[40px] font-bold tracking-tight text-neutral-900 max-w-3xl mx-auto mb-3 sm:mb-6 leading-[1.3] px-1">
          Staying consistent on social media shouldn’t become a second job
        </h2>

        {/* Subtitle */}
        <p className="text-[16px] md:text-[16px] lg:text-[18px] text-neutral-600 max-w-xl mx-auto mb-8 sm:mb-16 leading-[1.6] font-normal px-2">
          Between showings, listing appointments, calls and closings, social media always comes last.
          And your profile doesn’t show the busy, successful agent you are.
        </p>

        {/* Responsive Grid Layout to Guarantee Zero Overlap */}
        <div className="relative max-w-6xl mx-auto">
          {/* Subtle animated diagonal dot background grid behind cards */}
          <div
            className="absolute inset-0 pointer-events-none opacity-60 rounded-3xl -z-10 animate-grid-left-slow"
            style={sectionDiagonalDotGridStyle}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8 items-center justify-center">
            {/* Left Column: Pain Point Cards 1 & 2 */}
            <div className="hidden lg:flex lg:col-span-4 flex-col justify-center gap-8 text-left py-2">
              {/* Card 1: Finding what to post */}
              <div className="p-6 sm:p-7 rounded-3xl bg-white/95 backdrop-blur-md border border-neutral-200/90 shadow-[0_15px_35px_rgba(0,0,0,0.06)] relative overflow-hidden transition-all hover:-translate-y-1 group">
                <div
                  className="absolute inset-0 pointer-events-none rounded-3xl animate-grid-left opacity-80 group-hover:opacity-100 transition-opacity"
                  style={diagonalDotGridCardStyle}
                />
                <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4 relative z-10">
                  <Sparkles size={20} />
                </div>
                <h2 className="text-[20px] md:text-[22px] lg:text-[24px] leading-[1.3] font-bold text-neutral-900 mb-2 relative z-10">
                  Finding what to post
                </h2>
                <p className="text-[14px] leading-[1.5] text-neutral-600 font-normal relative z-10">
                  A fresh idea several times a week, without repeating what every other agent says.
                </p>
              </div>

              {/* Card 2: Remembering to post */}
              <div className="p-6 sm:p-7 rounded-3xl bg-white/95 backdrop-blur-md border border-neutral-200/90 shadow-[0_15px_35px_rgba(0,0,0,0.06)] relative overflow-hidden transition-all hover:-translate-y-1 group">
                <div
                  className="absolute inset-0 pointer-events-none rounded-3xl animate-grid-left opacity-80 group-hover:opacity-100 transition-opacity"
                  style={diagonalDotGridCardStyle}
                />
                <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4 relative z-10">
                  <Calendar size={20} />
                </div>
                <h2 className="text-[20px] md:text-[22px] lg:text-[24px] leading-[1.3] font-bold text-neutral-900 mb-2 relative z-10">
                  Remembering to post
                </h2>
                <p className="text-[14px] leading-[1.5] text-neutral-600 font-normal relative z-10">
                  Instagram, Facebook, LinkedIn, your Google Business Profile. Then doing it all again a few days later.
                </p>
              </div>
            </div>

            {/* Center Column: iPhone 18 Pro Max Showcase (Tall, Stretched Proportions) */}
            <div className="lg:col-span-4 flex justify-center">
              <div className="relative group w-full max-w-[360px] sm:max-w-[375px] flex justify-center">
                {/* Modern Ambient Backlight Glow */}
                <div className="absolute -inset-2 bg-gradient-to-tr from-rose-500/20 via-neutral-400/20 to-rose-400/10 rounded-[62px] blur-2xl opacity-75 group-hover:opacity-100 transition duration-500" />

                {/* iPhone 18 Pro Max Titanium Frame (Elongated 19.5:9 flagship aspect ratio) */}
                <div className="relative w-[305px] sm:w-[345px] md:w-[365px] min-h-[670px] sm:min-h-[740px] md:min-h-[790px] rounded-[54px] sm:rounded-[58px] p-[8px] sm:p-[10px] bg-gradient-to-b from-[#3a3d46] via-[#1a1b20] to-[#0c0d11] shadow-[0_35px_100px_-20px_rgba(0,0,0,0.5),0_0_0_1px_rgba(255,255,255,0.22)_inset,0_1px_3px_rgba(255,255,255,0.4)_inset] z-10 transition-transform duration-300 hover:scale-[1.015] flex flex-col">
                  {/* Ultra-narrow Titanium Bezel Frame */}
                  <div className="relative rounded-[46px] sm:rounded-[50px] overflow-hidden bg-black p-[2px] flex-1 flex flex-col">
                    {/* Inner Screen */}
                    <div className="w-full flex-1 bg-[#fafafa] rounded-[44px] sm:rounded-[48px] overflow-hidden pt-2.5 pb-2 px-3.5 sm:px-4 flex flex-col justify-between text-left select-none relative">
                      
                      {/* Top Bar: Status & Dynamic Island */}
                      <div>
                        {/* Status Bar */}
                        <div className="flex justify-between items-center px-1 pt-1 pb-1">
                          <span className="text-[12px] font-bold tracking-tight text-neutral-900 pl-1">9:41</span>
                          {/* iPhone Dynamic Island */}
                          <div className="w-24 sm:w-28 h-5 bg-black rounded-full shadow-md flex items-center justify-between px-2.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-neutral-700"></span>
                            <span className="w-2 h-2 rounded-full bg-neutral-900 border border-neutral-700/80"></span>
                          </div>
                          <div className="flex items-center gap-1.5 text-neutral-900 pr-1">
                            <span className="text-[9px] font-bold">5G</span>
                            <Wifi size={12} />
                            <Battery size={13} />
                          </div>
                        </div>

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
                            <Bell size={16} />
                            <MoreHorizontal size={16} />
                          </div>
                        </div>

                        {/* Profile Info */}
                        <div className="flex items-center gap-3.5 py-3">
                          <div className="relative">
                            <div className="p-0.5 rounded-full bg-gradient-to-tr from-rose-500 to-amber-400">
                              <img
                                src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=180&q=80"
                                alt="Sarah Mitchell"
                                className="w-13 h-13 sm:w-14 sm:h-14 rounded-full object-cover border-2 border-white"
                              />
                            </div>
                          </div>

                          <div className="flex-1 flex justify-around text-center">
                            <div>
                              <div className="text-[14px] sm:text-[15px] font-black text-neutral-950">9</div>
                              <div className="text-[10px] text-neutral-400 font-medium">posts</div>
                            </div>
                            <div>
                              <div className="text-[14px] sm:text-[15px] font-black text-neutral-950">212</div>
                              <div className="text-[10px] text-neutral-400 font-medium">followers</div>
                            </div>
                            <div>
                              <div className="text-[14px] sm:text-[15px] font-black text-neutral-950">180</div>
                              <div className="text-[10px] text-neutral-400 font-medium">following</div>
                            </div>
                          </div>
                        </div>

                        {/* Bio Details */}
                        <div className="space-y-0.5 text-[11px] text-neutral-700 mb-2.5">
                          <div className="font-bold text-neutral-950">Sarah Mitchell</div>
                          <div className="text-neutral-500 text-[10px]">Real estate advisor • Austin, TX</div>
                          <div className="text-neutral-600 text-[10.5px] leading-tight">
                            Luxury residential & waterfront specialist 🏡
                          </div>
                        </div>

                        {/* Modern Inactivity Alert Pill */}
                        <div className="my-2 p-2.5 rounded-2xl bg-gradient-to-r from-rose-50 to-rose-100/70 border border-rose-200/80 text-rose-700 flex items-center justify-between shadow-xs">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-xl bg-[#FF184C] text-white flex items-center justify-center shrink-0 shadow-xs">
                              <Clock size={12} />
                            </div>
                            <div>
                              <div className="text-[11px] font-bold text-rose-950 leading-none">Last post: 4 months ago</div>
                              <div className="text-[9px] text-rose-600 mt-0.5 font-medium">Algorithm visibility: -84%</div>
                            </div>
                          </div>
                          <span className="text-[9px] px-2 py-0.5 rounded-full bg-rose-200/80 font-bold text-[#FF184C] uppercase tracking-wider">
                            Dormant
                          </span>
                        </div>

                        {/* Profile Action Buttons */}
                        <div className="grid grid-cols-2 gap-2 my-2">
                          <div className="py-1 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-900 text-[11px] font-semibold text-center transition-colors">
                            Following
                          </div>
                          <div className="py-1 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-900 text-[11px] font-semibold text-center transition-colors">
                            Message
                          </div>
                        </div>

                        {/* Story Highlights (Dormant / Inactive) */}
                        <div className="flex items-center gap-3 py-1 overflow-x-hidden">
                          <div className="flex flex-col items-center gap-1">
                            <div className="w-10 h-10 rounded-full border border-dashed border-neutral-300 bg-neutral-100/70 flex items-center justify-center text-neutral-400">
                              <span className="text-xs">🏡</span>
                            </div>
                            <span className="text-[9px] text-neutral-500 font-medium">Listings</span>
                          </div>
                          <div className="flex flex-col items-center gap-1">
                            <div className="w-10 h-10 rounded-full border border-dashed border-neutral-300 bg-neutral-100/70 flex items-center justify-center text-neutral-400">
                              <span className="text-xs">📍</span>
                            </div>
                            <span className="text-[9px] text-neutral-500 font-medium">Austin</span>
                          </div>
                          <div className="flex flex-col items-center gap-1">
                            <div className="w-10 h-10 rounded-full border border-dashed border-neutral-300 bg-neutral-100/70 flex items-center justify-center text-neutral-400">
                              <span className="text-xs">⭐</span>
                            </div>
                            <span className="text-[9px] text-neutral-500 font-medium">Reviews</span>
                          </div>
                          <div className="flex flex-col items-center gap-1">
                            <div className="w-10 h-10 rounded-full border border-dashed border-neutral-300 bg-neutral-100/70 flex items-center justify-center text-neutral-400">
                              <span className="text-xs">🔑</span>
                            </div>
                            <span className="text-[9px] text-neutral-500 font-medium">Sold</span>
                          </div>
                        </div>

                        {/* Feed Tab Bar */}
                        <div className="grid grid-cols-3 border-t border-neutral-200/80 mt-1">
                          <div className="py-2 flex justify-center border-b-2 border-neutral-900 text-neutral-900">
                            <Grid size={15} />
                          </div>
                          <div className="py-2 flex justify-center text-neutral-400">
                            <Film size={15} />
                          </div>
                          <div className="py-2 flex justify-center text-neutral-400">
                            <UserCheck size={15} />
                          </div>
                        </div>

                        {/* Stretched Feed Grid matching iPhone Pro Max height */}
                        <div className="grid grid-cols-3 gap-1.5 mt-1.5">
                          {/* Row 1: 3 Old Posts from 4 months ago */}
                          <div className="aspect-square rounded-xl overflow-hidden bg-neutral-200 relative group shadow-inner">
                            <img
                              src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80"
                              alt="post 1"
                              className="w-full h-full object-cover grayscale opacity-65"
                            />
                            <div className="absolute inset-0 bg-neutral-900/15" />
                          </div>
                          <div className="aspect-square rounded-xl overflow-hidden bg-neutral-200 relative group shadow-inner">
                            <img
                              src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=200&q=80"
                              alt="post 2"
                              className="w-full h-full object-cover grayscale opacity-65"
                            />
                            <div className="absolute inset-0 bg-neutral-900/15" />
                          </div>
                          <div className="aspect-square rounded-xl overflow-hidden bg-neutral-200 relative group shadow-inner">
                            <img
                              src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=200&q=80"
                              alt="post 3"
                              className="w-full h-full object-cover grayscale opacity-65"
                            />
                            <div className="absolute inset-0 bg-neutral-900/15" />
                          </div>

                          {/* Row 2: Ghost Skeleton Empty Slots (Missed Posts) */}
                          <div className="aspect-square rounded-xl bg-neutral-100/80 border border-dashed border-neutral-300 flex items-center justify-center text-neutral-300 text-xs">
                            +
                          </div>
                          <div className="aspect-square rounded-xl bg-neutral-100/80 border border-dashed border-neutral-300 flex items-center justify-center text-neutral-300 text-xs">
                            +
                          </div>
                          <div className="aspect-square rounded-xl bg-neutral-100/80 border border-dashed border-neutral-300 flex items-center justify-center text-neutral-300 text-xs">
                            +
                          </div>

                          {/* Row 3: Extended Missed Opportunity Slots on iPhone Pro Max */}
                          <div className="aspect-square rounded-xl bg-neutral-100/60 border border-dashed border-neutral-200/90 flex items-center justify-center text-neutral-300 text-xs">
                            +
                          </div>
                          <div className="aspect-square rounded-xl bg-neutral-100/60 border border-dashed border-neutral-200/90 flex items-center justify-center text-neutral-300 text-xs">
                            +
                          </div>
                          <div className="aspect-square rounded-xl bg-neutral-100/60 border border-dashed border-neutral-200/90 flex items-center justify-center text-neutral-300 text-xs">
                            +
                          </div>
                        </div>
                      </div>

                      {/* Bottom Instagram Navigation Bar & iOS Home Indicator */}
                      <div className="pt-2">
                        <div className="flex items-center justify-around py-1.5 border-t border-neutral-200/70 text-neutral-700">
                          <Home size={17} className="text-neutral-900" />
                          <Search size={17} className="text-neutral-400" />
                          <PlusSquare size={17} className="text-neutral-400" />
                          <Film size={17} className="text-neutral-400" />
                          <div className="w-5 h-5 rounded-full overflow-hidden border border-neutral-300">
                            <img
                              src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=60&q=80"
                              alt="profile"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </div>

                        {/* iOS Home Indicator Bar */}
                        <div className="w-28 sm:w-32 h-1 bg-neutral-900 rounded-full mx-auto mt-1 mb-0.5" />
                      </div>

                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Pain Point Card 3 & 4 */}
            <div className="hidden lg:flex lg:col-span-4 flex-col justify-center gap-8 text-left py-2">
              {/* Card 3: Creating the content */}
              <div className="p-6 sm:p-7 rounded-3xl bg-white/95 backdrop-blur-md border border-neutral-200/90 shadow-[0_15px_35px_rgba(0,0,0,0.06)] relative overflow-hidden transition-all hover:-translate-y-1 group">
                <div
                  className="absolute inset-0 pointer-events-none rounded-3xl animate-grid-left opacity-80 group-hover:opacity-100 transition-opacity"
                  style={diagonalDotGridCardStyle}
                />
                <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4 relative z-10">
                  <PenTool size={20} />
                </div>
                <h2 className="text-[20px] md:text-[22px] lg:text-[24px] leading-[1.3] font-bold text-neutral-900 mb-2 relative z-10">
                  Creating the content
                </h2>
                <p className="text-[14px] leading-[1.5] text-neutral-600 font-normal relative z-10">
                  Writing the caption, finding photos, opening Canva, tweaking the design.
                </p>
              </div>

              {/* Card 4: Multi-platform grind */}
              <div className="p-6 sm:p-7 rounded-3xl bg-white/95 backdrop-blur-md border border-neutral-200/90 shadow-[0_15px_35px_rgba(0,0,0,0.06)] relative overflow-hidden transition-all hover:-translate-y-1 group">
                <div
                  className="absolute inset-0 pointer-events-none rounded-3xl animate-grid-left opacity-80 group-hover:opacity-100 transition-opacity"
                  style={diagonalDotGridCardStyle}
                />
                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4 relative z-10">
                  <AlertCircle size={20} />
                </div>
                <h2 className="text-[20px] md:text-[22px] lg:text-[24px] leading-[1.3] font-bold text-neutral-900 mb-2 relative z-10">
                  Multi-platform grind
                </h2>
                <p className="text-[14px] leading-[1.5] text-neutral-600 font-normal relative z-10">
                  Resize for Instagram, reformat for LinkedIn, update Google Business Profile.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile-only cards visible under phone */}
        <div className="grid grid-cols-1 gap-3 mt-8 lg:hidden text-left max-w-sm mx-auto">
          <div className="p-5 rounded-2xl bg-white border border-neutral-200 shadow-xs relative overflow-hidden group">
            <div
              className="absolute inset-0 pointer-events-none rounded-2xl animate-grid-left opacity-75"
              style={diagonalDotGridCardStyle}
            />
            <h2 className="text-[18px] leading-[1.3] font-bold text-neutral-900 mb-1 relative z-10">Finding what to post</h2>
            <p className="text-[14px] leading-[1.4] text-neutral-600 relative z-10">A fresh idea several times a week without repeating what other agents say.</p>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-neutral-200 shadow-xs relative overflow-hidden group">
            <div
              className="absolute inset-0 pointer-events-none rounded-2xl animate-grid-left opacity-75"
              style={diagonalDotGridCardStyle}
            />
            <h2 className="text-[18px] leading-[1.3] font-bold text-neutral-900 mb-1 relative z-10">Remembering to post</h2>
            <p className="text-[14px] leading-[1.4] text-neutral-600 relative z-10">Instagram, Facebook, LinkedIn, Google Business. Repeated every few days.</p>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-neutral-200 shadow-xs relative overflow-hidden group">
            <div
              className="absolute inset-0 pointer-events-none rounded-2xl animate-grid-left opacity-75"
              style={diagonalDotGridCardStyle}
            />
            <h2 className="text-[18px] leading-[1.3] font-bold text-neutral-900 mb-1 relative z-10">Creating the content</h2>
            <p className="text-[14px] leading-[1.4] text-neutral-600 relative z-10">Writing captions, finding photos, Canva, tweaking designs.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
