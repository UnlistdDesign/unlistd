'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search, SlidersHorizontal, LayoutGrid, Map, X, ChevronDown } from 'lucide-react'
import { ListingCard } from '@/components/listings/ListingCard'
import { Footer } from '@/components/layout/Footer'
import dynamic from 'next/dynamic'

const ListingsMap = dynamic(() => import('@/components/listings/ListingsMap'), { ssr: false })

interface Listing {
  id: string
  address: string
  city: string
  state: string
  beds: number
  baths: number
  sqft: number
  currentBid: number
  reservePrice: number
  auctionEnd: string
  photos: { url: string }[]
  bids: { id: string }[]
  _count: { bids: number }
  lat?: number
  lng?: number
}

const mockListings = [
  { id: 'mock-1', address: '2847 Barton Hills Drive', city: 'Austin', state: 'TX', beds: 4, baths: 3, sqft: 2850, currentBid: 892000, reservePrice: 875000, auctionEnd: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(), photos: [{ url: 'https://picsum.photos/seed/house1a/800/600' }], bids: [], _count: { bids: 10 }, lat: 30.2428, lng: -97.7784 },
  { id: 'mock-2', address: '1204 Clarkson Street', city: 'Austin', state: 'TX', beds: 3, baths: 2, sqft: 1850, currentBid: 658000, reservePrice: 645000, auctionEnd: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000 + 14 * 60 * 60 * 1000).toISOString(), photos: [{ url: 'https://picsum.photos/seed/house2a/800/600' }], bids: [], _count: { bids: 8 }, lat: 30.2567, lng: -97.7234 },
  { id: 'mock-3', address: '5523 Mesa Drive', city: 'Austin', state: 'TX', beds: 5, baths: 4, sqft: 4200, currentBid: 1487000, reservePrice: 1450000, auctionEnd: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString(), photos: [{ url: 'https://picsum.photos/seed/house3a/800/600' }], bids: [], _count: { bids: 10 }, lat: 30.3567, lng: -97.7634 },
  { id: 'mock-4', address: '3301 Duval Street, Unit 4B', city: 'Austin', state: 'TX', beds: 2, baths: 2, sqft: 1120, currentBid: 397000, reservePrice: 385000, auctionEnd: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000 + 6 * 60 * 60 * 1000).toISOString(), photos: [{ url: 'https://picsum.photos/seed/house4a/800/600' }], bids: [], _count: { bids: 8 }, lat: 30.2915, lng: -97.7383 },
  { id: 'mock-5', address: '9847 Scenic Loop Road', city: 'Austin', state: 'TX', beds: 4, baths: 3.5, sqft: 3400, currentBid: 1162000, reservePrice: 1150000, auctionEnd: new Date(Date.now() + 11 * 24 * 60 * 60 * 1000).toISOString(), photos: [{ url: 'https://picsum.photos/seed/house5a/800/600' }], bids: [], _count: { bids: 10 }, lat: 30.4234, lng: -97.8156 },
]

export default function ListingsPage() {
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [listings, setListings] = useState(mockListings)
  const [loading, setLoading] = useState(false)

  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    beds: '',
    type: '',
    city: '',
    sort: 'ending_soonest',
  })

  const fetchListings = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filters.minPrice) params.set('minPrice', filters.minPrice)
      if (filters.maxPrice) params.set('maxPrice', filters.maxPrice)
      if (filters.beds) params.set('beds', filters.beds)
      if (filters.type) params.set('type', filters.type)
      if (filters.city) params.set('city', filters.city)
      params.set('sort', filters.sort)

      const res = await fetch(`/api/listings?${params}`)
      if (res.ok) {
        const data = await res.json()
        if (data.listings.length > 0) {
          setListings(data.listings)
        }
      }
    } catch (e) {
      // Keep mock data
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => {
    fetchListings()
  }, [fetchListings])

  const clearFilters = () => {
    setFilters({ minPrice: '', maxPrice: '', beds: '', type: '', city: '', sort: 'ending_soonest' })
  }

  const hasFilters = Object.entries(filters).some(([k, v]) => v && k !== 'sort')

  return (
    <div className="min-h-screen pt-16">
      {/* Header */}
      <div className="bg-brand-card border-b border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="font-grotesk font-bold text-3xl sm:text-4xl text-brand-offwhite">
            Active Auctions
          </h1>
          <p className="text-brand-secondary mt-2">
            {listings.length} homes going fast — all buyers pre-approved, all bids transparent.
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="sticky top-16 z-40 bg-brand-bg/95 backdrop-blur border-b border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center gap-3">
            {/* Sort */}
            <div className="relative">
              <select
                value={filters.sort}
                onChange={(e) => setFilters(f => ({ ...f, sort: e.target.value }))}
                className="appearance-none bg-brand-card border border-brand-border text-sm px-4 py-2 pr-8 rounded-lg text-brand-offwhite focus:outline-none focus:border-brand-green/50 cursor-pointer"
              >
                <option value="ending_soonest">Ending Soonest</option>
                <option value="price_low">Price: Low to High</option>
                <option value="price_high">Price: High to Low</option>
                <option value="newest">Newest First</option>
              </select>
              <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-brand-secondary pointer-events-none" />
            </div>

            {/* Filter button */}
            <button
              onClick={() => setFiltersOpen(!filtersOpen)}
              className={`flex items-center gap-2 text-sm px-4 py-2 rounded-lg border transition-colors ${
                filtersOpen || hasFilters
                  ? 'border-brand-green/50 text-brand-green bg-brand-green/10'
                  : 'border-brand-border text-brand-secondary hover:text-brand-offwhite bg-brand-card'
              }`}
            >
              <SlidersHorizontal size={14} />
              Filters
              {hasFilters && <span className="bg-brand-green text-black text-xs w-4 h-4 rounded-full flex items-center justify-center">!</span>}
            </button>

            {hasFilters && (
              <button onClick={clearFilters} className="text-xs text-brand-secondary hover:text-brand-offwhite flex items-center gap-1">
                <X size={12} /> Clear
              </button>
            )}

            <div className="ml-auto flex items-center gap-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-brand-green/20 text-brand-green' : 'text-brand-secondary hover:text-brand-offwhite'}`}
              >
                <LayoutGrid size={16} />
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`p-2 rounded-lg transition-colors ${viewMode === 'map' ? 'bg-brand-green/20 text-brand-green' : 'text-brand-secondary hover:text-brand-offwhite'}`}
              >
                <Map size={16} />
              </button>
            </div>
          </div>

          {/* Expanded filters */}
          {filtersOpen && (
            <div className="mt-3 pt-3 border-t border-brand-border grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              <div>
                <label className="text-xs text-brand-secondary mb-1 block">Min Price</label>
                <input
                  type="number"
                  placeholder="$0"
                  value={filters.minPrice}
                  onChange={e => setFilters(f => ({ ...f, minPrice: e.target.value }))}
                  className="w-full bg-brand-card border border-brand-border rounded-lg px-3 py-2 text-sm text-brand-offwhite focus:outline-none focus:border-brand-green/50"
                />
              </div>
              <div>
                <label className="text-xs text-brand-secondary mb-1 block">Max Price</label>
                <input
                  type="number"
                  placeholder="No limit"
                  value={filters.maxPrice}
                  onChange={e => setFilters(f => ({ ...f, maxPrice: e.target.value }))}
                  className="w-full bg-brand-card border border-brand-border rounded-lg px-3 py-2 text-sm text-brand-offwhite focus:outline-none focus:border-brand-green/50"
                />
              </div>
              <div>
                <label className="text-xs text-brand-secondary mb-1 block">Min Beds</label>
                <select
                  value={filters.beds}
                  onChange={e => setFilters(f => ({ ...f, beds: e.target.value }))}
                  className="w-full bg-brand-card border border-brand-border rounded-lg px-3 py-2 text-sm text-brand-offwhite focus:outline-none focus:border-brand-green/50"
                >
                  <option value="">Any</option>
                  <option value="1">1+</option>
                  <option value="2">2+</option>
                  <option value="3">3+</option>
                  <option value="4">4+</option>
                  <option value="5">5+</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-brand-secondary mb-1 block">Property Type</label>
                <select
                  value={filters.type}
                  onChange={e => setFilters(f => ({ ...f, type: e.target.value }))}
                  className="w-full bg-brand-card border border-brand-border rounded-lg px-3 py-2 text-sm text-brand-offwhite focus:outline-none focus:border-brand-green/50"
                >
                  <option value="">Any Type</option>
                  <option value="SINGLE_FAMILY">Single Family</option>
                  <option value="CONDO">Condo</option>
                  <option value="TOWNHOUSE">Townhouse</option>
                  <option value="MULTI_FAMILY">Multi-Family</option>
                  <option value="LAND">Land</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-brand-secondary mb-1 block">City</label>
                <input
                  type="text"
                  placeholder="Austin"
                  value={filters.city}
                  onChange={e => setFilters(f => ({ ...f, city: e.target.value }))}
                  className="w-full bg-brand-card border border-brand-border rounded-lg px-3 py-2 text-sm text-brand-offwhite focus:outline-none focus:border-brand-green/50"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {viewMode === 'grid' ? (
          loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-brand-card border border-brand-border rounded-2xl overflow-hidden animate-pulse">
                  <div className="aspect-[4/3] bg-brand-border" />
                  <div className="p-5 space-y-3">
                    <div className="h-4 bg-brand-border rounded w-3/4" />
                    <div className="h-3 bg-brand-border rounded w-1/2" />
                    <div className="h-8 bg-brand-border rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {listings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  id={listing.id}
                  address={listing.address}
                  city={listing.city}
                  state={listing.state}
                  beds={listing.beds}
                  baths={listing.baths}
                  sqft={listing.sqft}
                  currentBid={listing.currentBid}
                  reservePrice={listing.reservePrice}
                  auctionEnd={listing.auctionEnd}
                  photoUrl={listing.photos[0]?.url}
                  bidCount={listing._count?.bids || 0}
                  status="ACTIVE"
                />
              ))}
            </div>
          )
        ) : (
          <div className="h-[600px] rounded-2xl overflow-hidden border border-brand-border">
            <ListingsMap listings={listings} />
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}
