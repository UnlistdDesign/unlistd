'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Bed, Bath, Square, Users, TrendingUp } from 'lucide-react'
import { CountdownTimer } from '@/components/ui/CountdownTimer'

interface ListingCardProps {
  id: string
  address: string
  city: string
  state: string
  beds: number
  baths: number
  sqft: number
  currentBid: number
  reservePrice: number
  auctionEnd: Date | string
  photoUrl?: string
  bidCount: number
  status: string
}

export function ListingCard({
  id,
  address,
  city,
  state,
  beds,
  baths,
  sqft,
  currentBid,
  reservePrice,
  auctionEnd,
  photoUrl,
  bidCount,
  status,
}: ListingCardProps) {
  const reserveMet = currentBid >= reservePrice

  return (
    <Link href={`/listings/${id}`} className="group block">
      <div className="bg-brand-card border border-brand-border rounded-2xl overflow-hidden hover:border-brand-green/30 transition-all duration-300 hover:shadow-lg hover:shadow-brand-green/5">
        {/* Photo */}
        <div className="relative aspect-[4/3] overflow-hidden bg-brand-border">
          {photoUrl ? (
            <Image
              src={photoUrl}
              alt={address}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-brand-border to-brand-card flex items-center justify-center">
              <span className="text-brand-secondary text-sm">No photo</span>
            </div>
          )}
          {/* Reserve badge */}
          <div className="absolute top-3 left-3">
            <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
              reserveMet
                ? 'bg-brand-green text-black'
                : 'bg-black/60 text-brand-offwhite border border-white/10'
            }`}>
              {reserveMet ? '✓ Reserve Met' : 'Bidding Active'}
            </span>
          </div>
          {/* Bidder count */}
          <div className="absolute top-3 right-3">
            <div className="flex items-center gap-1 bg-black/60 rounded-full px-2.5 py-1 text-xs text-brand-offwhite border border-white/10">
              <Users size={11} />
              <span>{bidCount}</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-5">
          {/* Address */}
          <div className="mb-3">
            <h3 className="font-grotesk font-semibold text-brand-offwhite group-hover:text-brand-green transition-colors line-clamp-1">
              {address}
            </h3>
            <p className="text-sm text-brand-secondary mt-0.5">{city}, {state}</p>
          </div>

          {/* Property details */}
          <div className="flex items-center gap-4 text-xs text-brand-secondary mb-4">
            <span className="flex items-center gap-1">
              <Bed size={12} />
              {beds} bd
            </span>
            <span className="flex items-center gap-1">
              <Bath size={12} />
              {baths} ba
            </span>
            <span className="flex items-center gap-1">
              <Square size={12} />
              {sqft.toLocaleString()} sqft
            </span>
          </div>

          {/* Bid info */}
          <div className="pt-4 border-t border-brand-border">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-xs text-brand-secondary mb-0.5 flex items-center gap-1">
                  <TrendingUp size={11} />
                  Current Bid
                </p>
                <p className="text-xl font-grotesk font-bold text-brand-offwhite">
                  ${currentBid.toLocaleString()}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-brand-secondary mb-0.5">Ends in</p>
                <CountdownTimer endDate={auctionEnd} size="sm" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  )
}
