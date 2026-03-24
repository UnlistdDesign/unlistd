'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import {
  TrendingUp, Eye, Trophy, Home, Bell, Settings,
  ArrowRight, Clock, CheckCircle2, AlertCircle
} from 'lucide-react'
import { CountdownTimer } from '@/components/ui/CountdownTimer'

// Mock dashboard data
const mockActiveBids = [
  {
    id: '1',
    listingId: 'mock-1',
    address: '2847 Barton Hills Drive',
    city: 'Austin',
    state: 'TX',
    photoUrl: 'https://picsum.photos/seed/house1a/400/300',
    currentBid: 892000,
    myBid: 892000,
    auctionEnd: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    isWinning: true,
    reserveMet: true,
    bidCount: 10,
  },
  {
    id: '2',
    listingId: 'mock-3',
    address: '5523 Mesa Drive',
    city: 'Austin',
    state: 'TX',
    photoUrl: 'https://picsum.photos/seed/house3a/400/300',
    currentBid: 1487000,
    myBid: 1472000,
    auctionEnd: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
    isWinning: false,
    reserveMet: true,
    bidCount: 10,
  },
]

const mockWatching = [
  {
    id: '3',
    listingId: 'mock-2',
    address: '1204 Clarkson Street',
    city: 'Austin',
    state: 'TX',
    photoUrl: 'https://picsum.photos/seed/house2a/400/300',
    currentBid: 658000,
    auctionEnd: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000 + 14 * 60 * 60 * 1000),
    reserveMet: true,
  },
]

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'bids' | 'watching' | 'won' | 'selling'>('bids')
  const [notifications, setNotifications] = useState({
    outbid: true,
    newBids: false,
    auctionEndingSoon: true,
    auctionWon: true,
  })

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  if (status === 'loading') {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-brand-green border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!session) return null

  const userName = session.user?.name || session.user?.email || 'User'
  const userInitial = userName[0].toUpperCase()

  return (
    <div className="min-h-screen pt-16">
      {/* Header */}
      <div className="bg-brand-card border-b border-brand-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-brand-green/20 border border-brand-green/30 flex items-center justify-center">
                <span className="text-brand-green text-xl font-bold font-grotesk">{userInitial}</span>
              </div>
              <div>
                <h1 className="font-grotesk font-bold text-2xl text-brand-offwhite">{userName}</h1>
                <p className="text-brand-secondary text-sm">{session.user?.email}</p>
              </div>
            </div>
            <Link
              href="/register/bidder"
              className="hidden sm:flex items-center gap-2 bg-brand-green/10 border border-brand-green/20 text-brand-green text-sm px-4 py-2 rounded-xl hover:bg-brand-green/20 transition-colors"
            >
              <CheckCircle2 size={14} />
              Complete Verification
            </Link>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-4 gap-4 mt-8">
            {[
              { icon: TrendingUp, label: 'Active Bids', value: '2', color: 'text-brand-green' },
              { icon: Eye, label: 'Watching', value: '1', color: 'text-blue-400' },
              { icon: Trophy, label: 'Won', value: '0', color: 'text-yellow-400' },
              { icon: Home, label: 'Selling', value: '0', color: 'text-purple-400' },
            ].map(({ icon: Icon, label, value, color }) => (
              <div key={label} className="bg-brand-bg border border-brand-border rounded-xl p-4">
                <Icon size={18} className={`${color} mb-2`} />
                <div className="font-grotesk font-bold text-xl text-brand-offwhite">{value}</div>
                <div className="text-xs text-brand-secondary">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Tabs */}
            <div className="flex gap-1 bg-brand-card border border-brand-border rounded-xl p-1 mb-6">
              {[
                { key: 'bids', label: 'Active Bids', icon: TrendingUp },
                { key: 'watching', label: 'Watching', icon: Eye },
                { key: 'won', label: 'Won', icon: Trophy },
                { key: 'selling', label: 'Selling', icon: Home },
              ].map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key as any)}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm transition-colors ${
                    activeTab === key ? 'bg-brand-green/20 text-brand-green font-medium' : 'text-brand-secondary hover:text-brand-offwhite'
                  }`}
                >
                  <Icon size={14} />
                  <span className="hidden sm:block">{label}</span>
                </button>
              ))}
            </div>

            {/* Tab Content */}
            {activeTab === 'bids' && (
              <div className="space-y-4">
                {mockActiveBids.map(bid => (
                  <div key={bid.id} className="bg-brand-card border border-brand-border rounded-2xl overflow-hidden hover:border-brand-green/20 transition-colors">
                    <div className="flex gap-4 p-4">
                      <div className="relative w-24 h-20 flex-shrink-0 rounded-xl overflow-hidden">
                        <Image src={bid.photoUrl} alt={bid.address} fill className="object-cover" sizes="96px" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-grotesk font-semibold text-brand-offwhite text-sm leading-tight">{bid.address}</h3>
                            <p className="text-xs text-brand-secondary">{bid.city}, {bid.state}</p>
                          </div>
                          <span className={`flex-shrink-0 text-xs px-2.5 py-1 rounded-full font-medium ${
                            bid.isWinning ? 'bg-brand-green/20 text-brand-green' : 'bg-red-500/20 text-red-400'
                          }`}>
                            {bid.isWinning ? '🏆 Winning' : '⚡ Outbid'}
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-3 mt-3">
                          <div>
                            <div className="text-xs text-brand-secondary">Your Bid</div>
                            <div className="text-sm font-semibold text-brand-offwhite">${bid.myBid.toLocaleString()}</div>
                          </div>
                          <div>
                            <div className="text-xs text-brand-secondary">Current High</div>
                            <div className={`text-sm font-semibold ${bid.isWinning ? 'text-brand-green' : 'text-red-400'}`}>
                              ${bid.currentBid.toLocaleString()}
                            </div>
                          </div>
                          <div>
                            <div className="text-xs text-brand-secondary">Ends in</div>
                            <CountdownTimer endDate={bid.auctionEnd} size="sm" />
                          </div>
                        </div>

                        <div className="flex items-center gap-3 mt-3">
                          <Link
                            href={`/listings/${bid.listingId}`}
                            className="text-xs text-brand-green hover:underline flex items-center gap-1"
                          >
                            View Listing <ArrowRight size={10} />
                          </Link>
                          {!bid.isWinning && (
                            <Link
                              href={`/listings/${bid.listingId}`}
                              className="text-xs bg-brand-green text-black font-medium px-3 py-1 rounded-lg hover:bg-brand-green/90 transition-colors"
                            >
                              Bid Again
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {mockActiveBids.length === 0 && (
                  <div className="text-center py-16 text-brand-secondary">
                    <TrendingUp size={40} className="mx-auto mb-4 opacity-30" />
                    <p className="font-medium text-brand-offwhite mb-2">No active bids yet</p>
                    <p className="text-sm mb-6">Browse auctions and start bidding</p>
                    <Link href="/listings" className="bg-brand-green text-black font-semibold px-6 py-3 rounded-xl hover:bg-brand-green/90 transition-colors">
                      Browse Listings
                    </Link>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'watching' && (
              <div className="space-y-4">
                {mockWatching.map(item => (
                  <div key={item.id} className="bg-brand-card border border-brand-border rounded-2xl p-4 flex gap-4">
                    <div className="relative w-24 h-20 flex-shrink-0 rounded-xl overflow-hidden">
                      <Image src={item.photoUrl} alt={item.address} fill className="object-cover" sizes="96px" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-grotesk font-semibold text-brand-offwhite text-sm">{item.address}</h3>
                      <p className="text-xs text-brand-secondary">{item.city}, {item.state}</p>
                      <div className="flex items-center gap-6 mt-2">
                        <div>
                          <div className="text-xs text-brand-secondary">Current Bid</div>
                          <div className="text-sm font-semibold text-brand-green">${item.currentBid.toLocaleString()}</div>
                        </div>
                        <div>
                          <div className="text-xs text-brand-secondary">Ends in</div>
                          <CountdownTimer endDate={item.auctionEnd} size="sm" />
                        </div>
                      </div>
                      <Link href={`/listings/${item.listingId}`} className="text-xs text-brand-green hover:underline flex items-center gap-1 mt-2">
                        View & Bid <ArrowRight size={10} />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {(activeTab === 'won' || activeTab === 'selling') && (
              <div className="text-center py-16 text-brand-secondary">
                <Trophy size={40} className="mx-auto mb-4 opacity-30" />
                <p className="font-medium text-brand-offwhite mb-2">
                  {activeTab === 'won' ? "You haven't won any auctions yet" : 'No listings yet'}
                </p>
                <p className="text-sm mb-6">
                  {activeTab === 'won' ? 'Keep bidding — your first win is coming' : 'List your home and start your auction'}
                </p>
                <Link
                  href={activeTab === 'won' ? '/listings' : '/sell'}
                  className="bg-brand-green text-black font-semibold px-6 py-3 rounded-xl hover:bg-brand-green/90 transition-colors"
                >
                  {activeTab === 'won' ? 'Browse Listings' : 'List Your Home'}
                </Link>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Notification Preferences */}
            <div className="bg-brand-card border border-brand-border rounded-2xl p-6">
              <h3 className="font-grotesk font-semibold text-brand-offwhite mb-4 flex items-center gap-2">
                <Bell size={16} className="text-brand-green" />
                Notifications
              </h3>
              <div className="space-y-4">
                {[
                  { key: 'outbid', label: 'When I\'m outbid' },
                  { key: 'newBids', label: 'New bids on my listings' },
                  { key: 'auctionEndingSoon', label: 'Auction ending soon (1h)' },
                  { key: 'auctionWon', label: 'When I win an auction' },
                ].map(({ key, label }) => (
                  <div key={key} className="flex items-center justify-between">
                    <span className="text-sm text-brand-secondary">{label}</span>
                    <button
                      onClick={() => setNotifications(n => ({ ...n, [key]: !n[key as keyof typeof n] }))}
                      className={`w-10 h-5.5 rounded-full relative transition-colors ${
                        notifications[key as keyof typeof notifications] ? 'bg-brand-green' : 'bg-brand-border'
                      }`}
                    >
                      <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform shadow ${
                        notifications[key as keyof typeof notifications] ? 'translate-x-5' : 'translate-x-0.5'
                      }`} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Account Status */}
            <div className="bg-brand-card border border-brand-border rounded-2xl p-6">
              <h3 className="font-grotesk font-semibold text-brand-offwhite mb-4">Account Status</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-brand-green/20 border border-brand-green/30 flex items-center justify-center">
                    <CheckCircle2 size={12} className="text-brand-green" />
                  </div>
                  <span className="text-sm text-brand-secondary">Email verified</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-orange-500/20 border border-orange-500/30 flex items-center justify-center">
                    <AlertCircle size={12} className="text-orange-400" />
                  </div>
                  <span className="text-sm text-brand-secondary">Identity pending</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-brand-border flex items-center justify-center">
                    <AlertCircle size={12} className="text-brand-secondary" />
                  </div>
                  <span className="text-sm text-brand-secondary">Bidder approval needed</span>
                </div>
              </div>
              <Link href="/register/bidder" className="block mt-5 text-center bg-brand-green text-black text-sm font-semibold py-3 rounded-xl hover:bg-brand-green/90 transition-colors">
                Complete Verification →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
