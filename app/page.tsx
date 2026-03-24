import Link from 'next/link'
import { ArrowRight, CheckCircle2, TrendingUp, Clock, Shield, ChevronRight, Star, Zap, Users, DollarSign, BadgeCheck } from 'lucide-react'
import { Footer } from '@/components/layout/Footer'
import { ListingCard } from '@/components/listings/ListingCard'
import { CountdownTimer } from '@/components/ui/CountdownTimer'
import { prisma } from '@/lib/prisma'

async function getFeaturedListings() {
  try {
    return await prisma.listing.findMany({
      where: { status: 'ACTIVE' },
      include: {
        photos: { where: { isPrimary: true }, take: 1 },
        bids: { select: { id: true } },
      },
      orderBy: { auctionEnd: 'asc' },
      take: 3,
    })
  } catch {
    return []
  }
}

export default async function HomePage() {
  const featuredListings = await getFeaturedListings()

  const mockListings = [
    {
      id: 'mock-1',
      address: '2847 Barton Hills Drive',
      city: 'Austin',
      state: 'TX',
      beds: 4,
      baths: 3,
      sqft: 2850,
      currentBid: 892000,
      reservePrice: 875000,
      auctionEnd: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      photoUrl: 'https://picsum.photos/seed/house1a/800/600',
      bidCount: 10,
      status: 'ACTIVE',
    },
    {
      id: 'mock-2',
      address: '1204 Clarkson Street',
      city: 'Austin',
      state: 'TX',
      beds: 3,
      baths: 2,
      sqft: 1850,
      currentBid: 658000,
      reservePrice: 645000,
      auctionEnd: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000 + 14 * 60 * 60 * 1000),
      photoUrl: 'https://picsum.photos/seed/house2a/800/600',
      bidCount: 8,
      status: 'ACTIVE',
    },
    {
      id: 'mock-3',
      address: '5523 Mesa Drive',
      city: 'Austin',
      state: 'TX',
      beds: 5,
      baths: 4,
      sqft: 4200,
      currentBid: 1487000,
      reservePrice: 1450000,
      auctionEnd: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
      photoUrl: 'https://picsum.photos/seed/house3a/800/600',
      bidCount: 10,
      status: 'ACTIVE',
    },
  ]

  const listings = featuredListings.length > 0
    ? featuredListings.map((l) => ({
        id: l.id,
        address: l.address,
        city: l.city,
        state: l.state,
        beds: l.beds,
        baths: l.baths,
        sqft: l.sqft,
        currentBid: l.currentBid,
        reservePrice: l.reservePrice,
        auctionEnd: l.auctionEnd || new Date(),
        photoUrl: l.photos[0]?.url,
        bidCount: l.bids.length,
        status: l.status,
      }))
    : mockListings

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center overflow-hidden pt-16">
        {/* Background */}
        <div className="absolute inset-0 bg-brand-bg">
          <div className="absolute inset-0 bg-gradient-radial from-brand-green/5 via-transparent to-transparent" />
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-brand-green/3 rounded-full blur-3xl" />
        </div>

        {/* Grid lines */}
        <div className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `linear-gradient(rgba(30,30,30,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(30,30,30,0.5) 1px, transparent 1px)`,
            backgroundSize: '80px 80px',
          }}
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-brand-green/10 border border-brand-green/20 rounded-full px-4 py-2 text-sm text-brand-green mb-8">
            <Zap size={14} className="fill-brand-green" />
            <span>The housing market, finally free.</span>
          </div>

          {/* Headline */}
          <h1 className="font-grotesk font-bold text-5xl sm:text-6xl lg:text-7xl xl:text-8xl text-brand-offwhite leading-[0.95] tracking-tight mb-6">
            Sell your home
            <br />
            <span className="text-gradient-green">in 14 days.</span>
            <br />
            Keep every dollar.
          </h1>

          <p className="text-xl sm:text-2xl text-brand-secondary max-w-2xl mx-auto mb-10 leading-relaxed font-light">
            No agents. No commissions. No games. Real buyers compete in transparent auctions — you pocket the difference.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
            <Link
              href="/sell"
              className="group bg-brand-green text-black font-semibold px-8 py-4 rounded-xl text-lg hover:bg-brand-green/90 transition-all flex items-center gap-2 shadow-lg shadow-brand-green/20"
            >
              List Your Home Free
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/listings"
              className="group border border-brand-border text-brand-offwhite font-medium px-8 py-4 rounded-xl text-lg hover:border-brand-green/30 hover:bg-brand-green/5 transition-all flex items-center gap-2"
            >
              Browse Active Auctions
              <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 max-w-lg mx-auto gap-8">
            <div className="text-center">
              <div className="text-3xl font-grotesk font-bold text-brand-offwhite">$0</div>
              <div className="text-xs text-brand-secondary mt-1">Commission</div>
            </div>
            <div className="text-center border-x border-brand-border">
              <div className="text-3xl font-grotesk font-bold text-brand-offwhite">14d</div>
              <div className="text-xs text-brand-secondary mt-1">Avg. Close</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-grotesk font-bold text-brand-offwhite">100%</div>
              <div className="text-xs text-brand-secondary mt-1">Transparent</div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-brand-green/10 border-y border-brand-green/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { icon: DollarSign, value: '$0', label: 'Agent Commission' },
              { icon: Clock, value: '14 Days', label: 'Average Close Time' },
              { icon: Shield, value: '100%', label: 'Transparent Pricing' },
              { icon: BadgeCheck, value: 'Pre-Approved', label: 'All Bidders Verified' },
            ].map(({ icon: Icon, value, label }) => (
              <div key={label} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-green/20 flex items-center justify-center flex-shrink-0">
                  <Icon size={18} className="text-brand-green" />
                </div>
                <div>
                  <div className="font-grotesk font-semibold text-brand-offwhite">{value}</div>
                  <div className="text-xs text-brand-secondary">{label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="font-grotesk font-bold text-4xl sm:text-5xl text-brand-offwhite mb-4">
            List. Compete. Close.
          </h2>
          <p className="text-brand-secondary text-lg max-w-xl mx-auto">
            The whole process in 3 steps. No surprises, no 3% sting at the end.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 relative">
          {/* Connecting line */}
          <div className="hidden md:block absolute top-12 left-1/3 right-1/3 h-px bg-gradient-to-r from-transparent via-brand-green/30 to-transparent" />

          {[
            {
              step: '01',
              icon: '🏠',
              title: 'List Your Home',
              description: 'Create your listing in under 10 minutes. Set your reserve price — it stays confidential. We handle verification and pre-approval of all bidders.',
            },
            {
              step: '02',
              icon: '🎯',
              title: 'Buyers Find You',
              description: 'Your 14-day auction goes live every Sunday. Pre-approved buyers compete openly — you see every bid in real time. No lowballs, no tire-kickers.',
            },
            {
              step: '03',
              icon: '🔑',
              title: 'Close in 14 Days',
              description: 'Winning bidder has their earnest money on deposit. Contracts signed within 24 hours. Standard 14-day close with no agent middleman eating your equity.',
            },
          ].map(({ step, icon, title, description }, idx) => (
            <div key={step} className="relative bg-brand-card border border-brand-border rounded-2xl p-8 hover:border-brand-green/30 transition-colors">
              <div className="absolute -top-4 left-8">
                <span className="bg-brand-green text-black text-xs font-bold px-3 py-1 rounded-full">{step}</span>
              </div>
              <div className="text-4xl mb-4 mt-2">{icon}</div>
              <h3 className="font-grotesk font-semibold text-xl text-brand-offwhite mb-3">{title}</h3>
              <p className="text-brand-secondary text-sm leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Listings */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex items-end justify-between mb-12">
          <div>
            <h2 className="font-grotesk font-bold text-4xl sm:text-5xl text-brand-offwhite mb-2">
              Live Auctions
            </h2>
            <p className="text-brand-secondary">Real homes. Real bids. Ending soon.</p>
          </div>
          <Link href="/listings" className="hidden sm:flex items-center gap-2 text-brand-green text-sm hover:gap-3 transition-all">
            View all <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map((listing) => (
            <ListingCard key={listing.id} {...listing} />
          ))}
        </div>

        <div className="text-center mt-10">
          <Link
            href="/listings"
            className="inline-flex items-center gap-2 border border-brand-border text-brand-offwhite px-6 py-3 rounded-xl hover:border-brand-green/30 hover:bg-brand-green/5 transition-all sm:hidden"
          >
            View All Listings <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-brand-card border-y border-brand-border">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-grotesk font-bold text-4xl sm:text-5xl text-brand-offwhite mb-4">
              The math doesn't lie.
            </h2>
            <p className="text-brand-secondary text-lg">
              On a $700K home, agents take $42,000. That's your money.
            </p>
          </div>

          <div className="rounded-2xl overflow-hidden border border-brand-border">
            <div className="grid grid-cols-3">
              <div className="bg-transparent p-4" />
              <div className="bg-red-500/10 p-4 text-center border-x border-brand-border">
                <span className="text-sm font-medium text-red-400">Traditional Agent</span>
              </div>
              <div className="bg-brand-green/10 p-4 text-center">
                <span className="text-sm font-semibold text-brand-green">Unlistd</span>
              </div>
            </div>

            {[
              { feature: 'Commission', traditional: '5–6% of sale', unlistd: '$0' },
              { feature: 'Average on $700K sale', traditional: '$35,000–$42,000', unlistd: '$0' },
              { feature: 'Listing visibility', traditional: 'MLS only', unlistd: 'Dedicated platform + SEO' },
              { feature: 'Buyer pre-approval', traditional: 'Often skipped', unlistd: 'Required for all bidders' },
              { feature: 'Price transparency', traditional: 'Hidden games', unlistd: 'Live bidding, all visible' },
              { feature: 'Close timeline', traditional: '30–60 days', unlistd: '14 days standard' },
              { feature: 'Earnest money', traditional: '1% optional', unlistd: 'Required, held in escrow' },
              { feature: 'Seller control', traditional: 'Agent decides', unlistd: 'You set reserve, you decide' },
            ].map(({ feature, traditional, unlistd }, idx) => (
              <div key={feature} className={`grid grid-cols-3 ${idx % 2 === 0 ? 'bg-white/2' : ''}`}>
                <div className="px-6 py-4 text-sm text-brand-secondary border-t border-brand-border">{feature}</div>
                <div className="px-6 py-4 text-sm text-center text-red-400/80 border-t border-x border-brand-border">{traditional}</div>
                <div className="px-6 py-4 text-sm text-center text-brand-green font-medium border-t border-brand-border">{unlistd}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="font-grotesk font-bold text-4xl sm:text-5xl text-brand-offwhite mb-4">
            Sellers love us.
          </h2>
          <p className="text-brand-secondary text-lg">Agents, not so much.</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              quote: "Sold my Austin home in 11 days. Final bid was $47K above my reserve. My agent friends don't speak to me anymore.",
              name: 'Marcus T.',
              location: 'Austin, TX',
              savings: '$38,000 saved',
            },
            {
              quote: "I was skeptical. Pre-approved bidders only? Real-time bids? It sounded too good. Then I got 14 bids in the first 48 hours.",
              name: 'Jennifer W.',
              location: 'Austin, TX',
              savings: '$31,500 saved',
            },
            {
              quote: "The traditional route was going to take months and cost me $52,000. Unlistd had everything done in 2 weeks. I kept my equity.",
              name: 'David K.',
              location: 'Austin, TX',
              savings: '$52,000 saved',
            },
          ].map(({ quote, name, location, savings }) => (
            <div key={name} className="bg-brand-card border border-brand-border rounded-2xl p-8 hover:border-brand-green/20 transition-colors">
              <div className="flex gap-1 mb-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={14} className="fill-brand-green text-brand-green" />
                ))}
              </div>
              <p className="text-brand-offwhite text-sm leading-relaxed mb-6">"{quote}"</p>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm text-brand-offwhite">{name}</p>
                  <p className="text-xs text-brand-secondary">{location}</p>
                </div>
                <span className="text-xs text-brand-green bg-brand-green/10 border border-brand-green/20 rounded-full px-3 py-1">
                  {savings}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center">
          <div className="bg-brand-card border border-brand-green/20 rounded-3xl p-12 glow-green">
            <h2 className="font-grotesk font-bold text-4xl sm:text-5xl text-brand-offwhite mb-4">
              Ready to keep your equity?
            </h2>
            <p className="text-brand-secondary text-lg mb-10">
              List your home free. Set your reserve. Watch verified buyers compete.
              Close in 14 days — on your terms.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/sell"
                className="group bg-brand-green text-black font-semibold px-10 py-5 rounded-xl text-lg hover:bg-brand-green/90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-brand-green/20"
              >
                List Your Home Free
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/listings"
                className="border border-brand-border text-brand-offwhite font-medium px-10 py-5 rounded-xl text-lg hover:border-brand-green/30 transition-all"
              >
                Browse Auctions
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
