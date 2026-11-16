export const INITIAL_CLIENTS = [
  {
    id: 'sarah-mitchell',
    name: 'Sarah Mitchell',
    role: 'Real Estate Agent',
    brokerage: 'Apex Realty Austin',
    location: 'Austin, Tea • Westlake & S. Congress',
    city: 'Austin',
    handle: '@sarah.sells.austin',
    website: 'sarahmitchellrealty.com',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    plan: 'Pro Studio ($149/mo)',
    mrr: 149,
    status: 'Active',
    autoPublish: true,
    monthApproved: false,
    specialties: 'Luxury, first-time buyers, single-family',
    clientsTarget: 'Families, first-time buyers, tech relocations',
    tone: 'Warm, approachable, market-savvy',
    brandColors: ['#1b2533', '#d4af37', '#f4ebd9', '#a3e635'],
    connectedAccounts: {
      instagram: { connected: true, handle: '@sarah.sells.austin', followers: '4.8K' },
      facebook: { connected: true, handle: 'Sarah Mitchell Austin Homes', followers: '2.1K' },
      linkedin: { connected: true, handle: 'Sarah Mitchell • Realtor', followers: '3.4K' },
      google: { connected: true, handle: 'Sarah Mitchell - Apex Realty', followers: '84 reviews' }
    },
    photos: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=400&q=80'
    ]
  },
  {
    id: 'gregory-mercer',
    name: 'Gregory Mercer',
    role: 'Broker / Owner',
    brokerage: 'Mercer Luxury Estates',
    location: 'Austin Hill Country, TX',
    city: 'Hill Country',
    handle: '@gregorymercer.luxury',
    website: 'mercerluxuryestates.com',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80',
    plan: 'Agency Elite ($299/mo)',
    mrr: 299,
    status: 'Active',
    autoPublish: true,
    monthApproved: true,
    specialties: 'Waterfront estates, ranch properties, architectural homes',
    clientsTarget: 'High-net-worth buyers, luxury sellers, investors',
    tone: 'Executive, authoritative, refined',
    brandColors: ['#0f172a', '#c29b61', '#f8fafc', '#334155'],
    connectedAccounts: {
      instagram: { connected: true, handle: '@gregorymercer.luxury', followers: '12.4K' },
      facebook: { connected: true, handle: 'Mercer Luxury Estates', followers: '6.9K' },
      linkedin: { connected: true, handle: 'Gregory Mercer', followers: '8.2K' },
      google: { connected: true, handle: 'Mercer Luxury Estates', followers: '142 reviews' }
    },
    photos: [
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=80'
    ]
  },
  {
    id: 'mathilde-rousseau',
    name: 'Mathilde Rousseau',
    role: 'Residential Specialist',
    brokerage: 'Compass Miami',
    location: 'Miami, FL • Brickell & Coconut Grove',
    city: 'Miami',
    handle: '@mathilde.miamihomes',
    website: 'mathilderousseau.com',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80',
    plan: 'Pro Studio ($149/mo)',
    mrr: 149,
    status: 'Active',
    autoPublish: true,
    monthApproved: true,
    specialties: 'Luxury condos, international buyers, pre-construction',
    clientsTarget: 'Relocating executives, condo buyers, investors',
    tone: 'Energetic, modern, insider-focused',
    brandColors: ['#111827', '#10b981', '#ecfdf5', '#6366f1'],
    connectedAccounts: {
      instagram: { connected: true, handle: '@mathilde.miamihomes', followers: '29.1K' },
      facebook: { connected: true, handle: 'Mathilde Miami Real Estate', followers: '5.3K' },
      linkedin: { connected: true, handle: 'Mathilde Rousseau', followers: '4.1K' },
      google: { connected: false, handle: 'Not connected', followers: '—' }
    },
    photos: [
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=400&q=80'
    ]
  },
  {
    id: 'marcus-vance',
    name: 'Marcus Vance',
    role: 'Senior Partner',
    brokerage: 'Vance & Co. Beverly Hills',
    location: 'Los Angeles, CA',
    city: 'Los Angeles',
    handle: '@marcusvance.la',
    website: 'vancerealtyla.com',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    plan: 'Agency Elite ($299/mo)',
    mrr: 299,
    status: 'Review Pending',
    autoPublish: false,
    monthApproved: false,
    specialties: 'Architectural modern, hillside villas, off-market deals',
    clientsTarget: 'Entertainment executives, luxury buyers',
    tone: 'Minimalist, direct, high-contrast',
    brandColors: ['#18181b', '#a3e635', '#f4f4f5', '#71717a'],
    connectedAccounts: {
      instagram: { connected: true, handle: '@marcusvance.la', followers: '18.7K' },
      facebook: { connected: true, handle: 'Vance & Co LA', followers: '4.2K' },
      linkedin: { connected: true, handle: 'Marcus Vance', followers: '6.8K' },
      google: { connected: true, handle: 'Vance & Co. Real Estate', followers: '96 reviews' }
    },
    photos: [
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=400&q=80'
    ]
  }
];

export const INITIAL_POSTS = [
  {
    id: 'post-1',
    clientId: 'sarah-mitchell',
    day: 1,
    title: 'October Market Update',
    type: 'Market Report',
    status: 'Posted',
    platform: 'LinkedIn',
    image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=500&q=80',
    caption: 'Austin housing inventory rose 2.4% this month. Here is what serious buyers in Q4 need to know before making an offer.'
  },
  {
    id: 'post-2',
    clientId: 'sarah-mitchell',
    day: 2,
    title: 'A Day in the Life of an Agent',
    type: 'Reel Vlog',
    status: 'Posted',
    platform: 'Instagram',
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=500&q=80',
    caption: 'From 7 AM coffee to 6 PM final walkthrough. Come with me through 3 client showings in Westlake.'
  },
  {
    id: 'post-3',
    clientId: 'sarah-mitchell',
    day: 3,
    title: 'Architectural Tour • Barton Creek',
    type: 'Luxury Feature',
    status: 'Posted',
    platform: 'Instagram',
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=500&q=80',
    caption: 'Double-height ceilings, custom white oak millwork, and a zero-edge infinity pool overlooking the greenbelt.'
  },
  {
    id: 'post-5',
    clientId: 'sarah-mitchell',
    day: 5,
    title: 'Your First Home Offer Checklist',
    type: 'Buyer Guide',
    status: 'Posted',
    platform: 'Instagram',
    image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=500&q=80',
    caption: 'Before you sign on the dotted line: 4 contract contingencies first-time buyers should never waive.'
  },
  {
    id: 'post-6',
    clientId: 'sarah-mitchell',
    day: 6,
    title: 'South Congress Neighborhood Guide',
    type: 'Local Focus',
    status: 'Posted',
    platform: 'Facebook',
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=500&q=80',
    caption: 'The best local coffee spots, top-rated schools, and hidden pocket parks in 78704.'
  },
  {
    id: 'post-7',
    clientId: 'sarah-mitchell',
    day: 7,
    title: 'Behind the Contract: Appraisal Gaps',
    type: 'Education',
    status: 'Posted',
    platform: 'LinkedIn',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=500&q=80',
    caption: 'Why strategic appraisal gap coverage is winning competitive offers without overpaying.'
  },
  {
    id: 'post-8',
    clientId: 'sarah-mitchell',
    day: 8,
    title: 'Just Listed • Clarksville Modern',
    type: 'Just Listed',
    status: 'Posted',
    platform: 'Instagram',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=500&q=80',
    caption: 'Modern farmhouse perfection in Clarksville. 4 Bed • 3.5 Bath. Open house this Saturday 1–4 PM.'
  },
  {
    id: 'post-9',
    clientId: 'sarah-mitchell',
    day: 9,
    title: 'Seller Tip: Interior Lighting',
    type: 'Quick Tip',
    status: 'Posted',
    platform: 'Instagram',
    image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=500&q=80',
    caption: 'Warm 2700K bulbs make your listing photography feel twice as inviting to online buyers.'
  },
  {
    id: 'post-10',
    clientId: 'sarah-mitchell',
    day: 10,
    title: 'Sold Over Asking in 4 Days',
    type: 'Social Proof',
    status: 'Posted',
    platform: 'Google Business',
    image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=500&q=80',
    caption: '“Sarah made buying our first Austin home completely stress-free!” — Congratulations Marcus & Jen!'
  },
  {
    id: 'post-12',
    clientId: 'sarah-mitchell',
    day: 12,
    title: 'Sell Like a Local Insider',
    type: 'Carousel',
    status: 'Scheduled',
    platform: 'Instagram',
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=500&q=80',
    caption: '3 things out-of-state buyers always ask when relocating to Central Texas.'
  },
  {
    id: 'post-13',
    clientId: 'sarah-mitchell',
    day: 13,
    title: 'Staged vs. Vacant: The ROI',
    type: 'Carousel',
    status: 'Scheduled',
    platform: 'Facebook',
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=500&q=80',
    caption: 'Swipe to see how tailored staging cut days-on-market in half for our latest seller.'
  },
  {
    id: 'post-14',
    clientId: 'sarah-mitchell',
    day: 14,
    title: '4% Interest Rate Breakdown',
    type: 'Finance Update',
    status: 'Needs Review',
    platform: 'LinkedIn',
    image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=500&q=80',
    caption: 'How a seller-funded 2-1 rate buydown changes your monthly payment in year one.'
  },
  {
    id: 'post-15',
    clientId: 'sarah-mitchell',
    day: 15,
    title: 'Chef Kitchen 30s Walkthrough',
    type: 'Video Reel',
    status: 'Scheduled',
    platform: 'Instagram',
    image: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=500&q=80',
    caption: 'Waterfall Taj Mahal quartzite island + hidden butler pantry. Would you cook here?'
  },
  {
    id: 'post-16',
    clientId: 'sarah-mitchell',
    day: 16,
    title: 'Repair Credit Negotiation',
    type: 'Carousel',
    status: 'Needs Review',
    platform: 'LinkedIn',
    image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=500&q=80',
    caption: 'How to negotiate inspection repair credits without delaying closing day.'
  },
  {
    id: 'post-17',
    clientId: 'sarah-mitchell',
    day: 17,
    title: 'Austin Weekend Guide',
    type: 'Lifestyle',
    status: 'Scheduled',
    platform: 'Instagram',
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=500&q=80',
    caption: 'Top 5 farmers markets, patio brunches, and open houses to check out this weekend.'
  },
  {
    id: 'post-19',
    clientId: 'sarah-mitchell',
    day: 19,
    title: 'Under Contract in 5 Days!',
    type: 'Milestone',
    status: 'Scheduled',
    platform: 'Instagram',
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=500&q=80',
    caption: 'Multiple offers and under contract above asking price in Travis Heights!'
  },
  {
    id: 'post-20',
    clientId: 'sarah-mitchell',
    day: 20,
    title: 'The 20% Down Payment Myth',
    type: 'Education',
    status: 'Scheduled',
    platform: 'Facebook',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=500&q=80',
    caption: 'Do you really need 20% down to buy a home in 2026? Let’s look at the actual numbers.'
  },
  {
    id: 'post-21',
    clientId: 'sarah-mitchell',
    day: 21,
    title: 'Texas Homestead Exemption Guide',
    type: 'Local Intel',
    status: 'Scheduled',
    platform: 'LinkedIn',
    image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=500&q=80',
    caption: 'Don’t forget to file your Texas homestead exemption—here is how much it saves you annually.'
  },
  {
    id: 'post-22',
    clientId: 'sarah-mitchell',
    day: 22,
    title: '3 Pre-Listing Upgrades With 150% ROI',
    type: 'Seller Guide',
    status: 'Scheduled',
    platform: 'Instagram',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=500&q=80',
    caption: 'Skip the full remodel. These 3 cosmetic updates bring the highest return at resale.'
  },
  {
    id: 'post-23',
    clientId: 'sarah-mitchell',
    day: 23,
    title: 'Closing Day Keys Hand-Off',
    type: 'Story',
    status: 'Scheduled',
    platform: 'Instagram',
    image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=500&q=80',
    caption: 'Handing over the keys to the Garcia family! Welcome home.'
  },
  {
    id: 'post-24',
    clientId: 'sarah-mitchell',
    day: 24,
    title: 'Custom Millwork Spotlight',
    type: 'Design',
    status: 'Scheduled',
    platform: 'Google Business',
    image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=500&q=80',
    caption: 'Fluted white oak cabinetry and natural stone in our newest Westlake listing.'
  },
  {
    id: 'post-26',
    clientId: 'sarah-mitchell',
    day: 26,
    title: 'Which Part of Austin Fits You Best?',
    type: 'Neighborhoods',
    status: 'Scheduled',
    platform: 'Instagram',
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=500&q=80',
    caption: 'Zilker vs. Mueller vs. Tarrytown—breaking down vibe, commute, and price point.'
  },
  {
    id: 'post-27',
    clientId: 'sarah-mitchell',
    day: 27,
    title: 'What the Listings Really Mean',
    type: 'Secrets',
    status: 'Scheduled',
    platform: 'Instagram',
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=500&q=80',
    caption: '“Cozy,” “motivated seller,” and “bring your contractor”—decoded by an agent.'
  },
  {
    id: 'post-28',
    clientId: 'sarah-mitchell',
    day: 28,
    title: 'The Questions Buyers Never Ask',
    type: 'Buyer FAQ',
    status: 'Needs Review',
    platform: 'LinkedIn',
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=500&q=80',
    caption: '5 questions you should ask at an open house that reveal the true condition of the property.'
  },
  {
    id: 'post-29',
    clientId: 'sarah-mitchell',
    day: 29,
    title: 'Showing Starts Before You Arrive',
    type: 'Checklist',
    status: 'Scheduled',
    platform: 'Facebook',
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=500&q=80',
    caption: 'Curb appeal checklist: what buyers notice in the first 8 seconds at the front door.'
  },
  {
    id: 'post-30',
    clientId: 'sarah-mitchell',
    day: 30,
    title: 'October Wrap-Up & November Preview',
    type: 'Market Report',
    status: 'Scheduled',
    platform: 'Instagram',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=500&q=80',
    caption: '4 homes closed, 2 new exclusives coming next week. DM me “LIST” for early access.'
  },
  // Gregory Mercer posts
  {
    id: 'greg-1',
    clientId: 'gregory-mercer',
    day: 3,
    title: 'Lake Travis Waterfront Estate Tour',
    type: 'Luxury Feature',
    status: 'Posted',
    platform: 'Instagram',
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=500&q=80',
    caption: 'Private deep-water dock, infinity edge pool, and panoramic Hill Country sunset views.'
  },
  {
    id: 'greg-2',
    clientId: 'gregory-mercer',
    day: 12,
    title: 'Hill Country Land & Ranch Valuation',
    type: 'Market Report',
    status: 'Scheduled',
    platform: 'LinkedIn',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=500&q=80',
    caption: 'Why acreage in West Austin and Dripping Springs continues to outperform urban condos.'
  },
  {
    id: 'greg-3',
    clientId: 'gregory-mercer',
    day: 21,
    title: 'Just Sold • $4.85M Barton Creek',
    type: 'Social Proof',
    status: 'Scheduled',
    platform: 'Instagram',
    image: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=500&q=80',
    caption: 'Represented both buyer and seller in this off-market architectural estate transaction.'
  },
  // Mathilde Rousseau posts
  {
    id: 'mathilde-1',
    clientId: 'mathilde-rousseau',
    day: 4,
    title: 'Brickell Penthouse Sky Tour',
    type: 'Reel Vlog',
    status: 'Posted',
    platform: 'Instagram',
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=500&q=80',
    caption: 'Step inside this 54th-floor Brickell penthouse with private elevator and Biscayne Bay views.'
  },
  {
    id: 'mathilde-2',
    clientId: 'mathilde-rousseau',
    day: 15,
    title: 'Miami Pre-Construction Buyer Guide',
    type: 'Buyer Guide',
    status: 'Scheduled',
    platform: 'LinkedIn',
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=500&q=80',
    caption: 'How deposit schedules and developer incentives work for 2026–2027 luxury towers.'
  },
  // Marcus Vance posts
  {
    id: 'marcus-1',
    clientId: 'marcus-vance',
    day: 6,
    title: 'Beverly Hills Trousdale Mid-Century',
    type: 'Just Listed',
    status: 'Posted',
    platform: 'Instagram',
    image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=500&q=80',
    caption: 'Restored 1962 architectural icon with jetliner views from Downtown LA to the Pacific.'
  },
  {
    id: 'marcus-2',
    clientId: 'marcus-vance',
    day: 18,
    title: 'Off-Market Pocket Listings Explained',
    type: 'Secrets',
    status: 'Needs Review',
    platform: 'LinkedIn',
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=500&q=80',
    caption: 'Why 40% of Westside luxury trades happen quietly before ever hitting the public MLS.'
  }
];

export const STUDIO_TEMPLATES = [
  {
    id: 'tpl-1',
    name: 'The Questions People Never Ask Me',
    category: 'Buyer FAQ',
    format: 'Carousel (6 slides)',
    uses: 412,
    conversionRate: '4.8%',
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'tpl-2',
    name: 'What The Listings Really Mean',
    category: 'Insider Secrets',
    format: 'Reel Cover + Script',
    uses: 538,
    conversionRate: '6.2%',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'tpl-3',
    name: '6 Reasons Why Knowing [City] Matters',
    category: 'Local Intel',
    format: 'Carousel (7 slides)',
    uses: 389,
    conversionRate: '5.1%',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'tpl-4',
    name: 'Your First Home Offer Checklist',
    category: 'Buyer Guide',
    format: 'Carousel (5 slides)',
    uses: 610,
    conversionRate: '7.4%',
    image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'tpl-5',
    name: 'Just Listed • Luxury Architectural Showcase',
    category: 'Just Listed',
    format: 'Single Feed + Story Set',
    uses: 724,
    conversionRate: '5.9%',
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 'tpl-6',
    name: '4% Interest Rate Buydown Breakdown',
    category: 'Mortgage & Finance',
    format: 'Infographic Carousel',
    uses: 495,
    conversionRate: '6.8%',
    image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=400&q=80'
  }
];
