'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Eye, EyeOff, Clock, MapPin, Bed, Bath, Ruler, ChevronLeft } from 'lucide-react'
import { CountdownTimer } from '@/components/ui/CountdownTimer'

interface ListingPhoto {
  url: string
  isPrimary: boolean
}

interface WatchedListing {
  id: string
  address: string
  city: string
  state: string
  zip: string
  beds: number
  baths: number
  sqft: number
  currentBid: number
  reservePrice: number
  status: string
  auctionEnd?: string | null
  photos: ListingPhoto[]
}

function fmt(n: number) {
  return '$' + n.toLocaleString('en-US', { maximumFractionDigits: 0 })
}

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Upcoming',
  ACTIVE:  'Live Auction',
  ENDED:   'Ended',
  SOLD:    'Sold',
}

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  ACTIVE:  'bg-brand-green/10 text-brand-green border-brand-green/20',
  ENDED:   'bg-gray-500/10 text-gray-400 border-gray-500/20',
  SOLD:    'bg-purple-500/10 text-purple-400 border-purple-500/20',
}

export default function WatchlistPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [listings, setListings] = useState<WatchedListing[]>([])
  const [loading, setLoading] = useState(true)
  const [removing, setRemoving] = useState<string | null>(null)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  async function fetchWatchlist() {
    const r = await fetch('/api/watchers/my')
    const data = await r.json()
    setListings(Array.isArray(data) ? data : [])
    setLoading(false)
  }

  useEffect(() => {
    if (status === 'authenticated') fetchWatchlist()
  }, [status])

  async function handleUnwatch(listingId: string) {
    setRemoving(listingId)
    await fetch('/api/watchers', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ listingId }),
    })
    setListings(prev => prev.filter(l => l.id !== listingId))
    setRemoving(null)
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-brand-green border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!session) return null

  return (
    <div className="min-h-screen pt-16 bg-brand-bg">
      {/* Header */}
      <div className="bg-brand-card border-b border-brand-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                <Eye size={16} className="text-blue-400" />
              </div>
              <div>
                <h1 className="font-grotesk font-bold text-xl text-brand-offwhite">
                  Watchlist
                  {listings.length > 0 && (
                    <span className="ml-2 text-sm font-normal text-brand-secondary">
                      ({listings.length} listing{listings.length !== 1 ? 's' : ''})
                    </span>
                  )}
                </h1>
                <p className="text-brand-secondary text-sm">Homes you're tracking</p>
              </div>
            </div>
            <Link
              href="/dashboard"
              className="flex items-center gap-1 text-sm text-brand-secondary hover:text-brand-offwhite transition-colors"
            >
              <ChevronLeft size={14} /> Dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {listings.length === 0 ? (
          <div className="border border-dashed border-brand-border rounded-2xl py-16 text-center">
            <Eye size={36} className="mx-auto text-brand-secondary mb-3 opacity-50" />
            <p className="text-brand-offwhite font-medium">You're not watching any listings yet</p>
            <p className="text-sm text-brand-secondary mt-1 mb-4">
              Browse auctions and click "Watch this home" to track them here.
            </p>
            <Link
              href="/listings"
              className="inline-flex items-center gap-2 border border-brand-border text-brand-secondary text-sm px-5 py-2.5 rounded-xl hover:text-brand-offwhite transition-colors"
            >
              Browse Listings
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {listings.map(listing => {
              const photo = listing.photos.find(p => p.isPrimary) ?? listing.photos[0]
              return (
                <div
                  key={listing.id}
                  className="bg-brand-card border border-brand-border rounded-2xl overflow-hidden hover:border-brand-green/20 transition-colors flex gap-4 p-4"
                >
                  {/* Photo */}
                  <div className="relative w-24 h-20 flex-shrink-0 rounded-xl overflow-hidden bg-brand-bg">
                    {photo ? (
                      <Image src={photo.url} alt={listing.address} fill className="object-cover" sizes="96px" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-brand-secondary">
                        <MapPin size={20} />
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${STATUS_COLORS[listing.status] ?? ''}`}>
                        {STATUS_LABELS[listing.status] ?? listing.status}
                      </span>
                      {listing.status === 'ACTIVE' && listing.auctionEnd && (
                        <span className="text-xs text-brand-secondary flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <CountdownTimer endDate={new Date(listing.auctionEnd)} size="sm" />
                        </span>
                      )}
                    </div>
                    <h3 className="font-grotesk font-semibold text-brand-offwhite text-sm truncate">
                      {listing.address}
                    </h3>
                    <p className="text-xs text-brand-secondary flex items-center gap-1 mb-2">
                      <MapPin className="w-3 h-3" />
                      {listing.city}, {listing.state}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-brand-secondary flex-wrap">
                      <span className="flex items-center gap-1"><Bed className="w-3 h-3" /> {listing.beds}</span>
                      <span className="flex items-center gap-1"><Bath className="w-3 h-3" /> {listing.baths}</span>
                      <span className="flex items-center gap-1"><Ruler className="w-3 h-3" /> {listing.sqft.toLocaleString()} sqft</span>
                      <span className="font-semibold text-brand-green">
                        {fmt(listing.currentBid || listing.reservePrice)}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex-shrink-0 flex flex-col gap-2 items-end">
                    <Link
                      href={`/listings/${listing.id}`}
                      className="text-xs bg-brand-green/10 border border-brand-green/20 text-brand-green px-3 py-1.5 rounded-lg hover:bg-brand-green/20 transition-colors"
                    >
                      View
                    </Link>
                    <button
                      onClick={() => handleUnwatch(listing.id)}
                      disabled={removing === listing.id}
                      className="flex items-center gap-1 text-xs text-brand-secondary hover:text-red-400 transition-colors disabled:opacity-50"
                    >
                      <EyeOff className="w-3.5 h-3.5" /> Unwatch
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
