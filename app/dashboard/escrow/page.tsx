'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Shield, DollarSign, AlertTriangle, ArrowDownRight, ArrowUpRight,
  FileText, RefreshCw, ChevronLeft
} from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────

interface EscrowTransaction {
  id: string
  transactionType: string
  amount: number
  fromParty: string
  toParty: string
  status: string
  referenceNumber: string
  description: string
  timestamp: string
}

interface EscrowAccount {
  id: string
  listingId: string
  escrowProvider: string
  escrowAccountNumber: string
  status: string
  earnestMoneyAmount: number
  totalPurchasePrice: number
  buyerId: string
  notes?: string | null
  transactions?: EscrowTransaction[]
  listing?: { address: string; city: string; state: string }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmt(dollars: number) {
  return '$' + dollars.toLocaleString('en-US', { maximumFractionDigits: 0 })
}

const STATUS_COLORS: Record<string, string> = {
  pending:            'bg-amber-500/10 text-amber-400 border-amber-500/20',
  funded:             'bg-blue-500/10 text-blue-400 border-blue-500/20',
  inspection_period:  'bg-purple-500/10 text-purple-400 border-purple-500/20',
  closing:            'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
  completed:          'bg-brand-green/10 text-brand-green border-brand-green/20',
  disputed:           'bg-red-500/10 text-red-400 border-red-500/20',
  refunded:           'bg-gray-500/10 text-gray-400 border-gray-500/20',
}

function statusColor(status: string) {
  return STATUS_COLORS[status] ?? 'bg-brand-border/50 text-brand-secondary border-brand-border'
}

function TxIcon({ type }: { type: string }) {
  if (type === 'earnest_money_deposit' || type === 'additional_deposit')
    return <ArrowDownRight className="w-4 h-4 text-brand-green" />
  if (type === 'disbursement_to_seller')
    return <ArrowUpRight className="w-4 h-4 text-blue-400" />
  if (type === 'refund_to_buyer')
    return <RefreshCw className="w-4 h-4 text-amber-400" />
  if (type === 'fee_to_platform' || type === 'fee_payment')
    return <FileText className="w-4 h-4 text-brand-secondary" />
  return <DollarSign className="w-4 h-4 text-brand-secondary" />
}

// ─── EscrowCard ───────────────────────────────────────────────────────────────

function EscrowCard({ account, userId }: { account: EscrowAccount; userId: string }) {
  const [loading, setLoading] = useState(false)
  const transactions = account.transactions ?? []
  const notes: { timestamp: string; note: string }[] = account.notes
    ? JSON.parse(account.notes)
    : []
  const isBuyer = userId === account.buyerId

  async function handleDeposit() {
    setLoading(true)
    await fetch(`/api/escrow/${account.id}/deposit`, { method: 'POST' })
    setLoading(false)
    window.location.reload()
  }

  async function handleDispute() {
    setLoading(true)
    await fetch(`/api/escrow/${account.id}/dispute`, { method: 'POST' })
    setLoading(false)
    window.location.reload()
  }

  const listingLabel = account.listing
    ? `${account.listing.address}, ${account.listing.city}, ${account.listing.state}`
    : `Listing ${account.listingId}`

  return (
    <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-brand-secondary font-mono">{account.escrowAccountNumber}</p>
          <p className="text-sm font-semibold text-brand-offwhite mt-0.5">{listingLabel}</p>
          <p className="text-xs text-brand-secondary mt-0.5">{account.escrowProvider}</p>
        </div>
        <span className={`text-xs px-3 py-1 rounded-full border font-medium capitalize ${statusColor(account.status)}`}>
          {account.status.replace(/_/g, ' ')}
        </span>
      </div>

      {/* Amounts */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-brand-bg rounded-xl p-3">
          <p className="text-xs text-brand-secondary">Earnest Money</p>
          <p className="text-sm font-bold tabular-nums text-brand-offwhite">{fmt(account.earnestMoneyAmount)}</p>
        </div>
        <div className="bg-brand-bg rounded-xl p-3">
          <p className="text-xs text-brand-secondary">Total Purchase Price</p>
          <p className="text-sm font-bold tabular-nums text-brand-offwhite">{fmt(account.totalPurchasePrice)}</p>
        </div>
      </div>

      {/* Actions */}
      {account.status === 'pending' && isBuyer && (
        <button
          onClick={handleDeposit}
          disabled={loading}
          className="flex items-center gap-2 bg-brand-green text-black text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-brand-green/90 transition-colors disabled:opacity-50"
        >
          <DollarSign className="w-4 h-4" />
          Make Deposit ({fmt(account.earnestMoneyAmount)})
        </button>
      )}
      {(account.status === 'funded' || account.status === 'inspection_period') && (
        <button
          onClick={handleDispute}
          disabled={loading}
          className="flex items-center gap-2 border border-red-500/30 text-red-400 text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-red-500/10 transition-colors"
        >
          <AlertTriangle className="w-4 h-4" /> File Dispute
        </button>
      )}

      {/* Transactions */}
      {transactions.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-brand-secondary uppercase tracking-wide mb-2">Transactions</p>
          <div className="space-y-1">
            {transactions.map(tx => (
              <div key={tx.id} className="flex items-center justify-between py-2 px-3 rounded-xl hover:bg-brand-bg text-xs">
                <div className="flex items-center gap-2">
                  <TxIcon type={tx.transactionType} />
                  <div>
                    <p className="font-medium text-brand-offwhite">{tx.description}</p>
                    <p className="text-brand-secondary">{new Date(tx.timestamp).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold tabular-nums text-brand-offwhite">{fmt(tx.amount)}</p>
                  <p className="text-brand-secondary font-mono">{tx.referenceNumber}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Timeline */}
      {notes.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-brand-secondary uppercase tracking-wide mb-2">Timeline</p>
          <div className="space-y-2">
            {notes.map((n, i) => (
              <div key={i} className="flex items-start gap-2 text-xs">
                <div className="w-1.5 h-1.5 rounded-full bg-brand-secondary mt-1.5 flex-shrink-0" />
                <div>
                  <p className="text-brand-offwhite">{n.note}</p>
                  <p className="text-brand-secondary">{new Date(n.timestamp).toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function EscrowPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [accounts, setAccounts] = useState<EscrowAccount[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  useEffect(() => {
    if (status !== 'authenticated') return
    fetch('/api/escrow')
      .then(r => r.json())
      .then(data => { setAccounts(data); setLoading(false) })
  }, [status])

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-brand-green border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!session) return null

  const userId = (session.user as any).id

  return (
    <div className="min-h-screen pt-16 bg-brand-bg">
      {/* Header */}
      <div className="bg-brand-card border-b border-brand-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-brand-green/10 border border-brand-green/20 flex items-center justify-center">
                <Shield size={16} className="text-brand-green" />
              </div>
              <div>
                <h1 className="font-grotesk font-bold text-xl text-brand-offwhite">Escrow Accounts</h1>
                <p className="text-brand-secondary text-sm">Track deposits, inspections, and closing</p>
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

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-4">
        {accounts.length === 0 ? (
          <div className="border border-dashed border-brand-border rounded-2xl py-16 text-center">
            <Shield size={36} className="mx-auto text-brand-secondary mb-3 opacity-50" />
            <p className="text-brand-offwhite font-medium">No escrow accounts yet</p>
            <p className="text-sm text-brand-secondary mt-1">
              When you win an auction, an escrow account will be created automatically.
            </p>
          </div>
        ) : (
          accounts.map(a => <EscrowCard key={a.id} account={a} userId={userId} />)
        )}
      </div>
    </div>
  )
}
