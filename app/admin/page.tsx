'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import {
  LayoutDashboard, Home, Users, TrendingUp, CheckCircle2,
  XCircle, Clock, Eye, AlertCircle, ChevronRight, BarChart3,
  Shield, FileText, AlertTriangle, Filter
} from 'lucide-react'

// ─── Fraud types ──────────────────────────────────────────────────────────────
interface FraudAlert {
  id: string
  listingId: string
  bidId: string | null
  alertType: string
  severity: string
  description: string
  evidence: string
  timestamp: string
  resolved: boolean
  resolvedBy: string | null
  listing?: { address: string; city: string; state: string }
  bid?: { amount: number; bidderId: string } | null
}

function TrustBadge({ score }: { score: number | null | undefined }) {
  const s = score ?? 100
  const cls =
    s >= 80 ? 'bg-brand-green/10 text-brand-green border-brand-green/20' :
    s >= 50 ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
              'bg-red-500/10 text-red-400 border-red-500/20'
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full border font-mono font-medium ${cls}`}>
      {s}
    </span>
  )
}

function SeverityBadge({ severity }: { severity: string }) {
  const cls =
    severity === 'high'   ? 'bg-red-500/10 text-red-400 border-red-500/20' :
    severity === 'medium' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                            'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
  return (
    <span className={`text-xs px-2.5 py-0.5 rounded-full border font-medium capitalize ${cls}`}>
      {severity}
    </span>
  )
}

const mockStats = {
  totalListings: 12,
  activeAuctions: 5,
  pendingReview: 3,
  totalBidsToday: 47,
  totalBidders: 28,
  pendingBidders: 4,
  totalVolume: '$6,686,000',
}

const mockPendingListings = [
  {
    id: 'p1',
    address: '4422 Red River Street',
    city: 'Austin',
    state: 'TX',
    beds: 3,
    baths: 2,
    sqft: 1680,
    reservePrice: 520000,
    submittedAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
    seller: 'Thomas Grant',
    photoUrl: 'https://picsum.photos/seed/pending1/400/300',
  },
  {
    id: 'p2',
    address: '8901 Circle Drive',
    city: 'Austin',
    state: 'TX',
    beds: 4,
    baths: 3,
    sqft: 2920,
    reservePrice: 780000,
    submittedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    seller: 'Maria Santos',
    photoUrl: 'https://picsum.photos/seed/pending2/400/300',
  },
]

const mockPendingBidders = [
  {
    id: 'b1',
    name: 'Tyler Washington',
    email: 'tyler@example.com',
    submittedAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
    docType: 'Mortgage Pre-Approval',
    approvalAmount: '$650,000',
  },
  {
    id: 'b2',
    name: 'Jessica Liu',
    email: 'jessica@example.com',
    submittedAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
    docType: 'Proof of Funds',
    approvalAmount: '$1,200,000',
  },
  {
    id: 'b3',
    name: 'Kevin Park',
    email: 'kevin@example.com',
    submittedAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
    docType: 'Proof of Funds',
    approvalAmount: '$450,000',
  },
]

const mockActiveAuctions = [
  { id: 'a1', address: '2847 Barton Hills Drive', currentBid: 892000, bidCount: 10, endDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), reserveMet: true },
  { id: 'a2', address: '1204 Clarkson Street', currentBid: 658000, bidCount: 8, endDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), reserveMet: true },
  { id: 'a3', address: '5523 Mesa Drive', currentBid: 1487000, bidCount: 10, endDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000), reserveMet: true },
  { id: 'a4', address: '3301 Duval Street', currentBid: 397000, bidCount: 8, endDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), reserveMet: true },
  { id: 'a5', address: '9847 Scenic Loop Road', currentBid: 1162000, bidCount: 10, endDate: new Date(Date.now() + 11 * 24 * 60 * 60 * 1000), reserveMet: true },
]

function formatTimeAgo(date: Date) {
  const diff = Date.now() - date.getTime()
  const hours = Math.floor(diff / 3600000)
  if (hours < 1) return 'Just now'
  return `${hours}h ago`
}

export default function AdminPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'overview' | 'listings' | 'bidders' | 'auctions' | 'fraud'>('overview')
  const [pendingListings, setPendingListings] = useState(mockPendingListings)
  const [pendingBidders, setPendingBidders] = useState(mockPendingBidders)
  const [fraudAlerts, setFraudAlerts] = useState<FraudAlert[]>([])
  const [fraudFilter, setFraudFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all')
  const [fraudUnresolvedOnly, setFraudUnresolvedOnly] = useState(true)
  const [fraudLoading, setFraudLoading] = useState(false)

  // Load fraud alerts when tab is active
  useEffect(() => {
    if (activeTab !== 'fraud') return
    setFraudLoading(true)
    const params = new URLSearchParams()
    if (fraudUnresolvedOnly) params.set('unresolved', 'true')
    if (fraudFilter !== 'all') params.set('severity', fraudFilter)
    fetch(`/api/fraud?${params}`)
      .then(r => r.json())
      .then(data => { setFraudAlerts(Array.isArray(data) ? data : []); setFraudLoading(false) })
      .catch(() => setFraudLoading(false))
  }, [activeTab, fraudFilter, fraudUnresolvedOnly])

  async function handleResolveAlert(id: string) {
    await fetch(`/api/fraud/${id}/resolve`, { method: 'POST' })
    setFraudAlerts(prev => prev.map(a => a.id === id ? { ...a, resolved: true } : a))
  }

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
    // In production, check for ADMIN role
  }, [status, router])

  if (status === 'loading') {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-brand-green border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const handleApprovelisting = async (id: string) => {
    setPendingListings(prev => prev.filter(l => l.id !== id))
  }

  const handleRejectListing = async (id: string) => {
    setPendingListings(prev => prev.filter(l => l.id !== id))
  }

  const handleApproveBidder = async (id: string) => {
    setPendingBidders(prev => prev.filter(b => b.id !== id))
  }

  const handleRejectBidder = async (id: string) => {
    setPendingBidders(prev => prev.filter(b => b.id !== id))
  }

  return (
    <div className="min-h-screen pt-16 bg-brand-bg">
      {/* Header */}
      <div className="bg-brand-card border-b border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-grotesk font-bold text-2xl text-brand-offwhite">Admin Panel</h1>
              <p className="text-brand-secondary text-sm">Unlistd Operations Dashboard</p>
            </div>
            <div className="flex items-center gap-2 bg-brand-green/10 border border-brand-green/20 rounded-xl px-4 py-2">
              <Shield size={14} className="text-brand-green" />
              <span className="text-brand-green text-sm font-medium">Admin Access</span>
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <div className="bg-brand-bg border-b border-brand-border sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-1 py-3 flex-wrap">
            {[
              { key: 'overview', label: 'Overview', icon: LayoutDashboard },
              { key: 'listings', label: `Listings (${pendingListings.length})`, icon: Home },
              { key: 'bidders', label: `Bidders (${pendingBidders.length})`, icon: Users },
              { key: 'auctions', label: 'Active Auctions', icon: TrendingUp },
              { key: 'fraud', label: 'Fraud Alerts', icon: AlertTriangle },
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors ${
                  activeTab === key ? 'bg-brand-green/20 text-brand-green font-medium' : 'text-brand-secondary hover:text-brand-offwhite'
                }`}
              >
                <Icon size={14} />
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Overview */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { icon: Home, label: 'Total Listings', value: mockStats.totalListings, color: 'text-brand-green' },
                { icon: TrendingUp, label: 'Active Auctions', value: mockStats.activeAuctions, color: 'text-blue-400' },
                { icon: Users, label: 'Total Bidders', value: mockStats.totalBidders, color: 'text-purple-400' },
                { icon: BarChart3, label: 'Bids Today', value: mockStats.totalBidsToday, color: 'text-yellow-400' },
              ].map(({ icon: Icon, label, value, color }) => (
                <div key={label} className="bg-brand-card border border-brand-border rounded-2xl p-6">
                  <Icon size={20} className={`${color} mb-3`} />
                  <div className="font-grotesk font-bold text-3xl text-brand-offwhite">{value}</div>
                  <div className="text-sm text-brand-secondary mt-1">{label}</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-brand-card border border-brand-border rounded-2xl p-6">
                <h3 className="font-grotesk font-semibold text-brand-offwhite mb-2">Total Platform Volume</h3>
                <div className="font-grotesk font-bold text-4xl text-brand-green">{mockStats.totalVolume}</div>
                <p className="text-xs text-brand-secondary mt-1">Across all active auctions</p>
              </div>
              <div className="bg-brand-card border border-brand-border rounded-2xl p-6">
                <h3 className="font-grotesk font-semibold text-brand-offwhite mb-2">Action Required</h3>
                <div className="space-y-2">
                  {pendingListings.length > 0 && (
                    <button onClick={() => setActiveTab('listings')} className="w-full flex items-center justify-between text-sm bg-orange-500/10 border border-orange-500/20 rounded-xl px-4 py-3 hover:bg-orange-500/20 transition-colors">
                      <span className="text-orange-400">{pendingListings.length} listings pending review</span>
                      <ChevronRight size={14} className="text-orange-400" />
                    </button>
                  )}
                  {pendingBidders.length > 0 && (
                    <button onClick={() => setActiveTab('bidders')} className="w-full flex items-center justify-between text-sm bg-blue-500/10 border border-blue-500/20 rounded-xl px-4 py-3 hover:bg-blue-500/20 transition-colors">
                      <span className="text-blue-400">{pendingBidders.length} bidders pending approval</span>
                      <ChevronRight size={14} className="text-blue-400" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Listing Review Queue */}
        {activeTab === 'listings' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-grotesk font-semibold text-xl text-brand-offwhite">Listing Review Queue</h2>
              <span className="text-sm text-brand-secondary">{pendingListings.length} pending</span>
            </div>

            {pendingListings.length === 0 ? (
              <div className="text-center py-16 bg-brand-card border border-brand-border rounded-2xl">
                <CheckCircle2 size={40} className="text-brand-green mx-auto mb-4" />
                <p className="text-brand-offwhite font-medium">All caught up!</p>
                <p className="text-brand-secondary text-sm">No listings pending review</p>
              </div>
            ) : (
              pendingListings.map(listing => (
                <div key={listing.id} className="bg-brand-card border border-brand-border rounded-2xl p-6">
                  <div className="flex gap-4">
                    <div className="relative w-28 h-20 flex-shrink-0 rounded-xl overflow-hidden">
                      <Image src={listing.photoUrl} alt={listing.address} fill className="object-cover" sizes="112px" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-grotesk font-semibold text-brand-offwhite">{listing.address}</h3>
                          <p className="text-sm text-brand-secondary">{listing.city}, {listing.state}</p>
                          <div className="flex gap-4 mt-2 text-xs text-brand-secondary">
                            <span>{listing.beds}bd/{listing.baths}ba</span>
                            <span>{listing.sqft.toLocaleString()} sqft</span>
                            <span>Reserve: ${listing.reservePrice.toLocaleString()}</span>
                          </div>
                          <div className="flex gap-4 mt-1 text-xs">
                            <span className="text-brand-secondary">Seller: <span className="text-brand-offwhite">{listing.seller}</span></span>
                            <span className="text-brand-secondary">Submitted: <span className="text-brand-offwhite">{formatTimeAgo(listing.submittedAt)}</span></span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-3 mt-4">
                        <button
                          onClick={() => handleApprovelisting(listing.id)}
                          className="flex items-center gap-2 bg-brand-green text-black text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-brand-green/90 transition-colors"
                        >
                          <CheckCircle2 size={14} /> Approve
                        </button>
                        <button
                          onClick={() => handleRejectListing(listing.id)}
                          className="flex items-center gap-2 border border-red-500/30 text-red-400 text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-red-500/10 transition-colors"
                        >
                          <XCircle size={14} /> Reject
                        </button>
                        <button className="flex items-center gap-2 border border-brand-border text-brand-secondary text-sm px-4 py-2.5 rounded-xl hover:text-brand-offwhite transition-colors">
                          <Eye size={14} /> Review Docs
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Bidder Verification Queue */}
        {activeTab === 'bidders' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-grotesk font-semibold text-xl text-brand-offwhite">Bidder Verification Queue</h2>
              <span className="text-sm text-brand-secondary">{pendingBidders.length} pending</span>
            </div>

            {pendingBidders.length === 0 ? (
              <div className="text-center py-16 bg-brand-card border border-brand-border rounded-2xl">
                <CheckCircle2 size={40} className="text-brand-green mx-auto mb-4" />
                <p className="text-brand-offwhite font-medium">All caught up!</p>
                <p className="text-brand-secondary text-sm">No bidders pending review</p>
              </div>
            ) : (
              pendingBidders.map(bidder => (
                <div key={bidder.id} className="bg-brand-card border border-brand-border rounded-2xl p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-brand-border flex items-center justify-center flex-shrink-0">
                        <span className="text-brand-secondary font-medium">{bidder.name[0]}</span>
                      </div>
                      <div>
                        <h3 className="font-grotesk font-semibold text-brand-offwhite">{bidder.name}</h3>
                        <p className="text-sm text-brand-secondary">{bidder.email}</p>
                        <div className="flex gap-4 mt-1 text-xs text-brand-secondary">
                          <span>Doc: <span className="text-brand-offwhite">{bidder.docType}</span></span>
                          <span>Amount: <span className="text-brand-green">{bidder.approvalAmount}</span></span>
                          <span>Submitted: <span className="text-brand-offwhite">{formatTimeAgo(bidder.submittedAt)}</span></span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3 mt-4">
                    <button
                      onClick={() => handleApproveBidder(bidder.id)}
                      className="flex items-center gap-2 bg-brand-green text-black text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-brand-green/90 transition-colors"
                    >
                      <CheckCircle2 size={14} /> Approve Bidder
                    </button>
                    <button
                      onClick={() => handleRejectBidder(bidder.id)}
                      className="flex items-center gap-2 border border-red-500/30 text-red-400 text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-red-500/10 transition-colors"
                    >
                      <XCircle size={14} /> Reject
                    </button>
                    <button className="flex items-center gap-2 border border-brand-border text-brand-secondary text-sm px-4 py-2.5 rounded-xl hover:text-brand-offwhite transition-colors">
                      <FileText size={14} /> View Docs
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Active Auctions */}
        {activeTab === 'auctions' && (
          <div className="space-y-4">
            <h2 className="font-grotesk font-semibold text-xl text-brand-offwhite">Active Auctions</h2>

            <div className="bg-brand-card border border-brand-border rounded-2xl overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-brand-border">
                    <th className="text-left px-6 py-4 text-xs text-brand-secondary font-medium">Property</th>
                    <th className="text-right px-6 py-4 text-xs text-brand-secondary font-medium">Current Bid</th>
                    <th className="text-right px-6 py-4 text-xs text-brand-secondary font-medium">Bids</th>
                    <th className="text-right px-6 py-4 text-xs text-brand-secondary font-medium hidden sm:table-cell">Ends</th>
                    <th className="text-right px-6 py-4 text-xs text-brand-secondary font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {mockActiveAuctions.map((auction, idx) => {
                    const daysLeft = Math.ceil((auction.endDate.getTime() - Date.now()) / (24 * 60 * 60 * 1000))
                    return (
                      <tr key={auction.id} className={`border-b border-brand-border last:border-0 ${idx % 2 === 0 ? '' : 'bg-white/1'}`}>
                        <td className="px-6 py-4">
                          <span className="text-sm text-brand-offwhite">{auction.address}</span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className="text-sm font-semibold text-brand-green">${auction.currentBid.toLocaleString()}</span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className="text-sm text-brand-offwhite">{auction.bidCount}</span>
                        </td>
                        <td className="px-6 py-4 text-right hidden sm:table-cell">
                          <span className={`text-sm ${daysLeft <= 1 ? 'text-red-400' : daysLeft <= 3 ? 'text-yellow-400' : 'text-brand-secondary'}`}>
                            {daysLeft}d
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className="text-xs bg-brand-green/20 text-brand-green px-2.5 py-1 rounded-full font-medium">
                            {auction.reserveMet ? '✓ Reserve Met' : 'Active'}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Fraud Alerts */}
        {activeTab === 'fraud' && (
          <div className="space-y-4">
            {/* Filters */}
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-grotesk font-semibold text-xl text-brand-offwhite flex-1">Fraud Alerts</h2>

              <label className="flex items-center gap-2 text-sm text-brand-secondary cursor-pointer">
                <input
                  type="checkbox"
                  checked={fraudUnresolvedOnly}
                  onChange={e => setFraudUnresolvedOnly(e.target.checked)}
                  className="accent-brand-green"
                />
                Unresolved only
              </label>

              <div className="flex items-center gap-1">
                <Filter size={12} className="text-brand-secondary" />
                {(['all', 'high', 'medium', 'low'] as const).map(s => (
                  <button
                    key={s}
                    onClick={() => setFraudFilter(s)}
                    className={`text-xs px-3 py-1.5 rounded-lg transition-colors capitalize ${
                      fraudFilter === s
                        ? 'bg-brand-green/20 text-brand-green'
                        : 'text-brand-secondary hover:text-brand-offwhite'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {fraudLoading ? (
              <div className="text-center py-16">
                <div className="w-8 h-8 border-2 border-brand-green border-t-transparent rounded-full animate-spin mx-auto" />
              </div>
            ) : fraudAlerts.length === 0 ? (
              <div className="text-center py-16 bg-brand-card border border-brand-border rounded-2xl">
                <CheckCircle2 size={40} className="text-brand-green mx-auto mb-4" />
                <p className="text-brand-offwhite font-medium">No fraud alerts</p>
                <p className="text-brand-secondary text-sm">All clear on the fraud front</p>
              </div>
            ) : (
              fraudAlerts.map(alert => (
                <div
                  key={alert.id}
                  className={`bg-brand-card border rounded-2xl p-5 transition-opacity ${
                    alert.resolved ? 'opacity-50 border-brand-border' : 'border-brand-border hover:border-red-500/20'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <SeverityBadge severity={alert.severity} />
                        <span className="text-xs text-brand-secondary font-mono bg-brand-bg px-2 py-0.5 rounded">
                          {alert.alertType}
                        </span>
                        {alert.resolved && (
                          <span className="text-xs text-brand-green font-medium">✓ Resolved</span>
                        )}
                      </div>
                      <p className="text-sm text-brand-offwhite">{alert.description}</p>
                      {alert.listing && (
                        <p className="text-xs text-brand-secondary mt-1">
                          Property: {alert.listing.address}, {alert.listing.city}, {alert.listing.state}
                        </p>
                      )}
                      <p className="text-xs text-brand-secondary mt-1">
                        {new Date(alert.timestamp).toLocaleString()}
                      </p>
                    </div>

                    {!alert.resolved && (
                      <button
                        onClick={() => handleResolveAlert(alert.id)}
                        className="flex-shrink-0 flex items-center gap-1.5 bg-brand-green/10 border border-brand-green/20 text-brand-green text-xs font-medium px-3 py-2 rounded-xl hover:bg-brand-green/20 transition-colors"
                      >
                        <CheckCircle2 size={12} /> Resolve
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  )
}
