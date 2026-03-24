'use client'

import { useState, useCallback, useEffect } from 'react'
import Image from 'next/image'
import { useSession } from 'next-auth/react'
import {
  Bed, Bath, Square, Calendar, MapPin, Shield, BadgeCheck,
  FileText, MessageSquare, TrendingUp, Users, ChevronDown,
  ChevronRight, Star, X, AlertCircle, Check, Clock, Eye, EyeOff
} from 'lucide-react'
import { CountdownTimer } from '@/components/ui/CountdownTimer'
import { BidModal } from '@/components/listings/BidModal'
import dynamic from 'next/dynamic'

const PropertyMap = dynamic(() => import('@/components/listings/PropertyMap'), { ssr: false })

interface Listing {
  id: string
  address: string
  city: string
  state: string
  zip: string
  lat?: number | null
  lng?: number | null
  type: string
  beds: number
  baths: number
  sqft: number
  yearBuilt?: number | null
  description: string
  reservePrice: number
  currentBid: number
  status: string
  auctionStart?: Date | string | null
  auctionEnd?: Date | string | null
  seller: { id: string; name: string | null; verified: boolean }
  photos: { id: string; url: string; isPrimary: boolean; caption?: string | null }[]
  documents: { id: string; url: string; type: string }[]
  bids: { id: string; amount: number; timestamp: Date | string; isWinning: boolean; bidder: { id: string; name: string } }[]
  comments: {
    id: string
    text: string
    type: string
    createdAt: Date | string
    author: { id: string; name: string | null; role: string }
    replies: {
      id: string
      text: string
      type: string
      createdAt: Date | string
      author: { id: string; name: string | null; role: string }
    }[]
  }[]
  _count: { bids: number }
}

function formatTimeAgo(date: Date | string) {
  const d = new Date(date)
  const diff = Date.now() - d.getTime()
  const mins = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  if (mins < 60) return `${mins}m ago`
  if (hours < 24) return `${hours}h ago`
  return `${days}d ago`
}

export function ListingDetailClient({ listing }: { listing: Listing }) {
  const { data: session } = useSession()
  const [activePhoto, setActivePhoto] = useState(0)
  const [bidModalOpen, setBidModalOpen] = useState(false)
  const [currentBid, setCurrentBid] = useState(listing.currentBid)
  const [bids, setBids] = useState(listing.bids)
  const [activeTab, setActiveTab] = useState<'qa' | 'community' | 'activity'>('qa')
  const [accordionOpen, setAccordionOpen] = useState<string | null>('details')
  const [commentText, setCommentText] = useState('')

  const reserveMet = currentBid >= listing.reservePrice
  const isActive = listing.status === 'ACTIVE'

  // ── Watch / Unwatch ──────────────────────────────────────────────────────
  const [watching, setWatching] = useState(false)
  const [watchBusy, setWatchBusy] = useState(false)

  useEffect(() => {
    if (!session?.user) return
    fetch(`/api/watchers?listingId=${listing.id}`)
      .then(r => r.json())
      .then(d => setWatching(d.watching))
      .catch(() => {})
  }, [session, listing.id])

  async function toggleWatch() {
    if (!session?.user) return
    setWatchBusy(true)
    try {
      if (watching) {
        await fetch('/api/watchers', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ listingId: listing.id }),
        })
        setWatching(false)
      } else {
        await fetch('/api/watchers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ listingId: listing.id }),
        })
        setWatching(true)
      }
    } catch {}
    setWatchBusy(false)
  }

  const onBidPlaced = useCallback((amount: number) => {
    setCurrentBid(amount)
    setBids(prev => [
      { id: Date.now().toString(), amount, timestamp: new Date(), isWinning: true, bidder: { id: 'me', name: 'You' } },
      ...prev.map(b => ({ ...b, isWinning: false })),
    ])
    setBidModalOpen(false)
  }, [])

  const neighborhoodData = {
    walkScore: 82,
    bikeScore: 74,
    transitScore: 58,
    schools: [
      { name: 'Barton Hills Elementary', rating: 9, distance: '0.3 mi' },
      { name: 'O. Henry Middle School', rating: 8, distance: '1.1 mi' },
      { name: 'Austin High School', rating: 8, distance: '1.4 mi' },
    ],
    amenities: [
      { name: 'Barton Springs Pool', distance: '0.4 mi' },
      { name: 'Whole Foods Market', distance: '0.8 mi' },
      { name: 'Barton Creek Greenbelt', distance: '0.5 mi' },
      { name: 'South Congress Ave', distance: '0.9 mi' },
    ],
  }

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Photo Gallery */}
        <div className="mb-8">
          <div className="relative aspect-[16/9] sm:aspect-[2/1] rounded-2xl overflow-hidden bg-brand-border">
            <Image
              src={listing.photos[activePhoto]?.url || 'https://picsum.photos/seed/placeholder/1200/800'}
              alt={listing.address}
              fill
              className="object-cover"
              sizes="(max-width: 1280px) 100vw, 1280px"
              priority
            />
            {listing.photos[activePhoto]?.caption && (
              <div className="absolute bottom-4 left-4 bg-black/60 text-white text-sm px-3 py-1 rounded-full">
                {listing.photos[activePhoto].caption}
              </div>
            )}
            <div className="absolute bottom-4 right-4 bg-black/60 text-white text-xs px-3 py-1 rounded-full">
              {activePhoto + 1} / {listing.photos.length}
            </div>
          </div>

          {/* Thumbnails */}
          {listing.photos.length > 1 && (
            <div className="flex gap-2 mt-3 overflow-x-auto pb-2">
              {listing.photos.map((photo, idx) => (
                <button
                  key={photo.id}
                  onClick={() => setActivePhoto(idx)}
                  className={`relative flex-shrink-0 w-20 h-14 rounded-lg overflow-hidden border-2 transition-colors ${
                    activePhoto === idx ? 'border-brand-green' : 'border-brand-border'
                  }`}
                >
                  <Image src={photo.url} alt="" fill className="object-cover" sizes="80px" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Main Layout */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Title & Address */}
            <div>
              <div className="flex items-start justify-between gap-4 mb-2">
                <h1 className="font-grotesk font-bold text-2xl sm:text-3xl text-brand-offwhite">
                  {listing.address}
                </h1>
                <span className={`flex-shrink-0 text-xs font-medium px-3 py-1 rounded-full ${
                  reserveMet ? 'bg-brand-green/20 text-brand-green border border-brand-green/30' : 'bg-brand-card border border-brand-border text-brand-secondary'
                }`}>
                  {reserveMet ? '✓ Reserve Met' : 'Bidding Active'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-brand-secondary">
                <MapPin size={14} />
                <span className="text-sm">{listing.city}, {listing.state} {listing.zip}</span>
              </div>
            </div>

            {/* Verification Badges */}
            <div className="flex flex-wrap gap-3">
              {[
                { icon: BadgeCheck, label: 'Identity Verified', active: true },
                { icon: Shield, label: 'Pre-Approval on File', active: true },
                { icon: Check, label: 'Title Checked', active: true },
                { icon: Users, label: 'All Bidders Pre-Approved', active: true },
              ].map(({ icon: Icon, label, active }) => (
                <div key={label} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium ${
                  active
                    ? 'bg-brand-green/10 text-brand-green border border-brand-green/20'
                    : 'bg-brand-card text-brand-secondary border border-brand-border'
                }`}>
                  <Icon size={13} />
                  {label}
                </div>
              ))}
            </div>

            {/* Property Quick Stats */}
            <div className="grid grid-cols-4 gap-4">
              {[
                { icon: Bed, value: listing.beds, label: 'Beds' },
                { icon: Bath, value: listing.baths, label: 'Baths' },
                { icon: Square, value: `${listing.sqft.toLocaleString()}`, label: 'Sqft' },
                { icon: Calendar, value: listing.yearBuilt || 'N/A', label: 'Built' },
              ].map(({ icon: Icon, value, label }) => (
                <div key={label} className="bg-brand-card border border-brand-border rounded-xl p-4 text-center">
                  <Icon size={18} className="text-brand-green mx-auto mb-2" />
                  <div className="font-grotesk font-semibold text-brand-offwhite">{value}</div>
                  <div className="text-xs text-brand-secondary">{label}</div>
                </div>
              ))}
            </div>

            {/* Description */}
            <div className="bg-brand-card border border-brand-border rounded-2xl p-6">
              <h2 className="font-grotesk font-semibold text-lg text-brand-offwhite mb-4">About This Home</h2>
              <p className="text-brand-secondary text-sm leading-relaxed">{listing.description}</p>
            </div>

            {/* Accordion: Property Details */}
            <div className="space-y-3">
              {[
                {
                  key: 'details',
                  title: 'Property Details',
                  content: (
                    <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm">
                      {[
                        { label: 'Property Type', value: listing.type.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase()) },
                        { label: 'Bedrooms', value: listing.beds },
                        { label: 'Bathrooms', value: listing.baths },
                        { label: 'Square Feet', value: listing.sqft.toLocaleString() },
                        { label: 'Year Built', value: listing.yearBuilt || 'Unknown' },
                        { label: 'Lot Size', value: '0.24 acres' },
                        { label: 'HOA', value: 'None' },
                        { label: 'Parking', value: '2-car garage' },
                      ].map(({ label, value }) => (
                        <div key={label} className="flex justify-between py-2 border-b border-brand-border">
                          <span className="text-brand-secondary">{label}</span>
                          <span className="text-brand-offwhite font-medium">{value}</span>
                        </div>
                      ))}
                    </div>
                  ),
                },
                {
                  key: 'tax',
                  title: 'Tax & Financial',
                  content: (
                    <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm">
                      {[
                        { label: 'Annual Taxes', value: '$14,280' },
                        { label: 'Tax Year', value: '2023' },
                        { label: 'Assessed Value', value: '$842,000' },
                        { label: 'Zoning', value: 'SF-3' },
                        { label: 'MLS #', value: 'N/A (Off-market)' },
                        { label: 'School District', value: 'Austin ISD' },
                      ].map(({ label, value }) => (
                        <div key={label} className="flex justify-between py-2 border-b border-brand-border">
                          <span className="text-brand-secondary">{label}</span>
                          <span className="text-brand-offwhite font-medium">{value}</span>
                        </div>
                      ))}
                    </div>
                  ),
                },
                {
                  key: 'neighborhood',
                  title: 'Neighborhood',
                  content: (
                    <div className="space-y-6">
                      {/* Scores */}
                      <div className="grid grid-cols-3 gap-4">
                        {[
                          { label: 'Walk Score', value: neighborhoodData.walkScore },
                          { label: 'Bike Score', value: neighborhoodData.bikeScore },
                          { label: 'Transit Score', value: neighborhoodData.transitScore },
                        ].map(({ label, value }) => (
                          <div key={label} className="text-center">
                            <div className={`text-3xl font-grotesk font-bold ${value >= 70 ? 'text-brand-green' : value >= 50 ? 'text-yellow-400' : 'text-brand-secondary'}`}>{value}</div>
                            <div className="text-xs text-brand-secondary">{label}</div>
                          </div>
                        ))}
                      </div>

                      {/* Schools */}
                      <div>
                        <h4 className="text-sm font-medium text-brand-offwhite mb-3">Nearby Schools</h4>
                        <div className="space-y-2">
                          {neighborhoodData.schools.map(school => (
                            <div key={school.name} className="flex items-center justify-between text-sm">
                              <div>
                                <span className="text-brand-offwhite">{school.name}</span>
                                <span className="text-brand-secondary ml-2">{school.distance}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Star size={11} className="fill-brand-green text-brand-green" />
                                <span className="text-brand-green font-medium">{school.rating}/10</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Amenities */}
                      <div>
                        <h4 className="text-sm font-medium text-brand-offwhite mb-3">Nearby Amenities</h4>
                        <div className="grid grid-cols-2 gap-2">
                          {neighborhoodData.amenities.map(amenity => (
                            <div key={amenity.name} className="flex items-center gap-2 text-sm">
                              <div className="w-1.5 h-1.5 rounded-full bg-brand-green flex-shrink-0" />
                              <span className="text-brand-secondary">{amenity.name} <span className="text-brand-secondary/50">({amenity.distance})</span></span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ),
                },
              ].map(({ key, title, content }) => (
                <div key={key} className="bg-brand-card border border-brand-border rounded-2xl overflow-hidden">
                  <button
                    onClick={() => setAccordionOpen(accordionOpen === key ? null : key)}
                    className="w-full flex items-center justify-between p-6 text-left"
                  >
                    <span className="font-grotesk font-semibold text-brand-offwhite">{title}</span>
                    <ChevronDown
                      size={18}
                      className={`text-brand-secondary transition-transform ${accordionOpen === key ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {accordionOpen === key && (
                    <div className="px-6 pb-6">{content}</div>
                  )}
                </div>
              ))}
            </div>

            {/* Documents */}
            <div className="bg-brand-card border border-brand-border rounded-2xl p-6">
              <h2 className="font-grotesk font-semibold text-lg text-brand-offwhite mb-4 flex items-center gap-2">
                <FileText size={18} className="text-brand-green" />
                Documents
              </h2>
              <div className="space-y-3">
                {[
                  { type: 'INSPECTION', label: 'Inspection Report', available: true },
                  { type: 'DISCLOSURE', label: 'Seller Disclosure', available: true },
                  { type: 'TITLE_PRELIM', label: 'Title Preliminary Report', available: false },
                ].map(({ type, label, available }) => {
                  const doc = listing.documents.find(d => d.type === type)
                  return (
                    <div key={type} className="flex items-center justify-between py-3 border-b border-brand-border last:border-0">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${doc || available ? 'bg-brand-green/20' : 'bg-brand-border'}`}>
                          <FileText size={14} className={doc || available ? 'text-brand-green' : 'text-brand-secondary'} />
                        </div>
                        <span className="text-sm text-brand-offwhite">{label}</span>
                      </div>
                      {doc || available ? (
                        <a href={doc?.url || '#'} className="text-xs text-brand-green hover:underline">View PDF</a>
                      ) : (
                        <span className="text-xs text-brand-secondary">Pending</span>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Map */}
            {listing.lat && listing.lng && (
              <div className="bg-brand-card border border-brand-border rounded-2xl overflow-hidden">
                <div className="p-6 pb-0">
                  <h2 className="font-grotesk font-semibold text-lg text-brand-offwhite mb-4">Location</h2>
                </div>
                <div className="h-64">
                  <PropertyMap lat={listing.lat} lng={listing.lng} address={listing.address} />
                </div>
              </div>
            )}

            {/* Community Section */}
            <div className="bg-brand-card border border-brand-border rounded-2xl p-6">
              <h2 className="font-grotesk font-semibold text-lg text-brand-offwhite mb-6 flex items-center gap-2">
                <MessageSquare size={18} className="text-brand-green" />
                Community
              </h2>

              {/* Tabs */}
              <div className="flex gap-1 mb-6 bg-brand-bg rounded-xl p-1">
                {[
                  { key: 'qa', label: 'Q&A' },
                  { key: 'community', label: 'Neighbors' },
                  { key: 'activity', label: 'Activity' },
                ].map(({ key, label }) => (
                  <button
                    key={key}
                    onClick={() => setActiveTab(key as any)}
                    className={`flex-1 text-sm py-2 rounded-lg transition-colors ${
                      activeTab === key
                        ? 'bg-brand-card text-brand-offwhite font-medium'
                        : 'text-brand-secondary hover:text-brand-offwhite'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Comment Form */}
              {session && (
                <div className="mb-6">
                  <textarea
                    value={commentText}
                    onChange={e => setCommentText(e.target.value)}
                    placeholder={activeTab === 'qa' ? 'Ask the seller a question...' : 'Share something with the community...'}
                    className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 text-sm text-brand-offwhite placeholder-brand-secondary focus:outline-none focus:border-brand-green/50 resize-none"
                    rows={3}
                  />
                  <div className="flex justify-end mt-2">
                    <button
                      disabled={!commentText.trim()}
                      className="bg-brand-green text-black text-sm font-medium px-4 py-2 rounded-lg disabled:opacity-50 hover:bg-brand-green/90 transition-colors"
                    >
                      Post
                    </button>
                  </div>
                </div>
              )}

              {/* Comments */}
              <div className="space-y-6">
                {listing.comments
                  .filter(c => {
                    if (activeTab === 'qa') return c.type === 'QUESTION' || c.type === 'ANSWER'
                    if (activeTab === 'community') return c.type === 'COMMUNITY'
                    return true
                  })
                  .map(comment => (
                    <div key={comment.id} className="space-y-3">
                      <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-brand-border flex items-center justify-center flex-shrink-0">
                          <span className="text-xs font-medium text-brand-secondary">
                            {comment.author.name?.[0] || '?'}
                          </span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-medium text-brand-offwhite">{comment.author.name}</span>
                            <span className={`text-xs px-2 py-0.5 rounded-full ${
                              comment.author.role === 'SELLER' ? 'bg-brand-green/20 text-brand-green' :
                              comment.author.role === 'ADMIN' ? 'bg-blue-500/20 text-blue-400' :
                              'bg-brand-border text-brand-secondary'
                            }`}>
                              {comment.author.role}
                            </span>
                            <span className="text-xs text-brand-secondary">{formatTimeAgo(comment.createdAt)}</span>
                          </div>
                          <p className="text-sm text-brand-secondary">{comment.text}</p>
                        </div>
                      </div>

                      {/* Replies */}
                      {comment.replies?.length > 0 && (
                        <div className="ml-11 space-y-3">
                          {comment.replies.map(reply => (
                            <div key={reply.id} className="flex gap-3">
                              <div className="w-7 h-7 rounded-full bg-brand-green/20 border border-brand-green/30 flex items-center justify-center flex-shrink-0">
                                <span className="text-xs font-medium text-brand-green">
                                  {reply.author.name?.[0] || '?'}
                                </span>
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="text-sm font-medium text-brand-offwhite">{reply.author.name}</span>
                                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                                    reply.author.role === 'SELLER' ? 'bg-brand-green/20 text-brand-green' :
                                    'bg-brand-border text-brand-secondary'
                                  }`}>
                                    {reply.author.role}
                                  </span>
                                  <span className="text-xs text-brand-secondary">{formatTimeAgo(reply.createdAt)}</span>
                                </div>
                                <p className="text-sm text-brand-secondary">{reply.text}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          </div>

          {/* Right Column — Sticky Bid Panel */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-4">
              {/* Current Bid Card */}
              <div className="bg-brand-card border border-brand-green/20 rounded-2xl p-6 glow-green">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp size={16} className="text-brand-green" />
                  <span className="text-sm text-brand-secondary">Current Bid</span>
                </div>
                <div className="text-4xl font-grotesk font-bold text-brand-offwhite mb-1">
                  ${currentBid.toLocaleString()}
                </div>
                <div className={`text-xs font-medium mb-6 ${reserveMet ? 'text-brand-green' : 'text-brand-secondary'}`}>
                  {reserveMet ? '✓ Reserve met — will sell' : 'Reserve not yet met'}
                </div>

                {/* Countdown */}
                <div className="bg-brand-bg rounded-xl p-4 mb-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Clock size={14} className="text-brand-secondary" />
                    <span className="text-xs text-brand-secondary">Auction ends in</span>
                  </div>
                  {listing.auctionEnd ? (
                    <CountdownTimer endDate={listing.auctionEnd} size="lg" />
                  ) : (
                    <span className="text-brand-secondary text-sm">Date TBD</span>
                  )}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="bg-brand-bg rounded-xl p-3 text-center">
                    <div className="text-xl font-grotesk font-bold text-brand-offwhite">{bids.length}</div>
                    <div className="text-xs text-brand-secondary">Total Bids</div>
                  </div>
                  <div className="bg-brand-bg rounded-xl p-3 text-center">
                    <div className="text-xl font-grotesk font-bold text-brand-offwhite">14</div>
                    <div className="text-xs text-brand-secondary">Days Left Max</div>
                  </div>
                </div>

                {isActive ? (
                  <>
                    <button
                      onClick={() => setBidModalOpen(true)}
                      className="w-full bg-brand-green text-black font-semibold py-4 rounded-xl text-lg hover:bg-brand-green/90 transition-colors shadow-lg shadow-brand-green/20 mb-3"
                    >
                      Place Bid
                    </button>
                    <p className="text-xs text-brand-secondary text-center">
                      Pre-approval required. All bids binding.
                    </p>
                  </>
                ) : (
                  <div className="text-center text-brand-secondary text-sm">
                    This auction has ended.
                  </div>
                )}

                {/* Watch button */}
                {session?.user && (
                  <button
                    onClick={toggleWatch}
                    disabled={watchBusy}
                    className={`w-full mt-3 flex items-center justify-center gap-2 py-3 rounded-xl border text-sm font-medium transition-colors disabled:opacity-50 ${
                      watching
                        ? 'bg-blue-500/10 border-blue-500/20 text-blue-400 hover:bg-red-500/10 hover:border-red-500/20 hover:text-red-400'
                        : 'border-brand-border text-brand-secondary hover:border-blue-500/30 hover:text-blue-400'
                    }`}
                  >
                    {watching
                      ? <><EyeOff size={14} /> Watching — click to unwatch</>
                      : <><Eye size={14} /> Watch this home</>
                    }
                  </button>
                )}
              </div>

              {/* Bid History */}
              <div className="bg-brand-card border border-brand-border rounded-2xl p-6">
                <h3 className="font-grotesk font-semibold text-brand-offwhite mb-4 flex items-center gap-2">
                  <TrendingUp size={16} className="text-brand-green" />
                  Bid History
                </h3>
                <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                  {bids.map((bid, idx) => (
                    <div key={bid.id} className={`flex items-center justify-between text-sm ${bid.isWinning ? 'text-brand-offwhite' : 'text-brand-secondary'}`}>
                      <div className="flex items-center gap-2">
                        {bid.isWinning && <div className="w-1.5 h-1.5 rounded-full bg-brand-green" />}
                        <span>{bid.bidder.name}</span>
                      </div>
                      <div className="text-right">
                        <div className={`font-medium ${bid.isWinning ? 'text-brand-green' : ''}`}>
                          ${bid.amount.toLocaleString()}
                        </div>
                        <div className="text-xs text-brand-secondary/70">{formatTimeAgo(bid.timestamp)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Verified Bidder Info */}
              <div className="bg-brand-card border border-brand-border rounded-2xl p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-brand-green/20 border border-brand-green/30 flex items-center justify-center">
                    <span className="text-brand-green text-sm font-medium">
                      {listing.seller.name?.[0] || 'S'}
                    </span>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-brand-offwhite">{listing.seller.name}</div>
                    <div className="text-xs text-brand-secondary flex items-center gap-1">
                      {listing.seller.verified && <BadgeCheck size={11} className="text-brand-green" />}
                      Verified Seller
                    </div>
                  </div>
                </div>
                <p className="text-xs text-brand-secondary">
                  All sellers on Unlistd are identity-verified. Questions? Use the Q&A section.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bid Modal */}
      <BidModal
        isOpen={bidModalOpen}
        onClose={() => setBidModalOpen(false)}
        listingId={listing.id}
        currentBid={currentBid}
        address={listing.address}
        onBidPlaced={onBidPlaced}
      />
    </>
  )
}
