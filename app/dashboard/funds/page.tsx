'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Landmark, CheckCircle2, AlertCircle, Trash2, Plus, Building2,
  Shield, ChevronLeft, X
} from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────

interface BankLink {
  id: string
  institutionName: string
  institutionId: string
  accountType: string
  accountMask: string
  availableBalance?: number | null
  verificationStatus: string
  lastVerifiedAt?: string | null
}

// ─── Mock banks ───────────────────────────────────────────────────────────────

const BANKS = [
  { name: 'Chase', id: 'ins_chase' },
  { name: 'Bank of America', id: 'ins_boa' },
  { name: 'Wells Fargo', id: 'ins_wells' },
  { name: 'Regions Bank', id: 'ins_regions' },
  { name: 'BBVA', id: 'ins_bbva' },
  { name: 'Navy Federal', id: 'ins_navyfed' },
]

function fmt(dollars: number) {
  return '$' + dollars.toLocaleString('en-US', { maximumFractionDigits: 0 })
}

// ─── LinkBankModal ────────────────────────────────────────────────────────────

function LinkBankModal({ onClose, onLinked }: { onClose: () => void; onLinked: () => void }) {
  const [step, setStep] = useState<'select' | 'details'>('select')
  const [selectedBank, setSelectedBank] = useState<typeof BANKS[0] | null>(null)
  const [accountType, setAccountType] = useState('checking')
  const [busy, setBusy] = useState(false)

  async function handleConnect() {
    if (!selectedBank) return
    setBusy(true)
    const mask = String(Math.floor(1000 + Math.random() * 9000))
    await fetch('/api/funds', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        institutionName: selectedBank.name,
        institutionId: selectedBank.id,
        accountType,
        accountMask: mask,
      }),
    })
    setBusy(false)
    onLinked()
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-brand-card border border-brand-border rounded-2xl p-6 w-full max-w-md mx-4 space-y-4"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {step === 'select' ? <Building2 className="w-5 h-5 text-brand-green" /> : <Landmark className="w-5 h-5 text-brand-green" />}
            <h3 className="font-grotesk font-semibold text-brand-offwhite">
              {step === 'select' ? 'Select Your Bank' : selectedBank?.name}
            </h3>
          </div>
          <button onClick={onClose} className="text-brand-secondary hover:text-brand-offwhite">
            <X size={16} />
          </button>
        </div>

        {step === 'select' ? (
          <>
            <p className="text-xs text-brand-secondary">Choose your financial institution to begin linking.</p>
            <div className="grid grid-cols-2 gap-2">
              {BANKS.map(bank => (
                <button
                  key={bank.id}
                  onClick={() => setSelectedBank(bank)}
                  className={`border rounded-xl p-3 text-sm text-left transition-colors ${
                    selectedBank?.id === bank.id
                      ? 'border-brand-green bg-brand-green/10 text-brand-offwhite'
                      : 'border-brand-border text-brand-secondary hover:border-brand-green/40 hover:text-brand-offwhite'
                  }`}
                >
                  <Landmark className="w-4 h-4 mb-1" />
                  <p className="font-medium">{bank.name}</p>
                </button>
              ))}
            </div>
            <button
              disabled={!selectedBank}
              onClick={() => setStep('details')}
              className="w-full bg-brand-green text-black font-semibold py-3 rounded-xl hover:bg-brand-green/90 transition-colors disabled:opacity-40"
            >
              Continue
            </button>
          </>
        ) : (
          <>
            <p className="text-xs text-brand-secondary">Select your account type to connect.</p>
            <div className="flex gap-2">
              {['checking', 'savings'].map(type => (
                <button
                  key={type}
                  onClick={() => setAccountType(type)}
                  className={`flex-1 border rounded-xl p-3 text-sm text-center capitalize transition-colors ${
                    accountType === type
                      ? 'border-brand-green bg-brand-green/10 text-brand-offwhite'
                      : 'border-brand-border text-brand-secondary'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
            <button
              onClick={handleConnect}
              disabled={busy}
              className="w-full bg-brand-green text-black font-semibold py-3 rounded-xl hover:bg-brand-green/90 transition-colors disabled:opacity-50"
            >
              {busy ? 'Connecting…' : 'Connect Account'}
            </button>
            <button
              onClick={() => setStep('select')}
              className="w-full border border-brand-border text-brand-secondary py-3 rounded-xl hover:text-brand-offwhite transition-colors text-sm"
            >
              Back
            </button>
          </>
        )}
      </div>
    </div>
  )
}

// ─── BankCard ─────────────────────────────────────────────────────────────────

function BankCard({ link, onRefresh }: { link: BankLink; onRefresh: () => void }) {
  const [busy, setBusy] = useState(false)
  const isVerified = link.verificationStatus === 'verified'

  async function handleVerify() {
    setBusy(true)
    await fetch(`/api/funds/${link.id}/verify`, { method: 'POST' })
    setBusy(false)
    onRefresh()
  }

  async function handleUnlink() {
    setBusy(true)
    await fetch(`/api/funds/${link.id}`, { method: 'DELETE' })
    setBusy(false)
    onRefresh()
  }

  return (
    <div className="bg-brand-card border border-brand-border rounded-2xl p-5">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
            isVerified ? 'bg-brand-green/10 border border-brand-green/20' : 'bg-amber-500/10 border border-amber-500/20'
          }`}>
            {isVerified
              ? <CheckCircle2 className="w-5 h-5 text-brand-green" />
              : <AlertCircle className="w-5 h-5 text-amber-400" />
            }
          </div>
          <div>
            <p className="font-semibold text-sm text-brand-offwhite">{link.institutionName}</p>
            <p className="text-xs text-brand-secondary capitalize">
              {link.accountType} · ****{link.accountMask}
            </p>
          </div>
        </div>
        <span className={`text-xs px-2.5 py-1 rounded-full border font-medium capitalize ${
          isVerified
            ? 'bg-brand-green/10 text-brand-green border-brand-green/20'
            : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
        }`}>
          {link.verificationStatus}
        </span>
      </div>

      {isVerified && link.availableBalance != null && (
        <div className="mt-4 bg-brand-bg rounded-xl p-3">
          <p className="text-xs text-brand-secondary">Verified Balance</p>
          <p className="text-xl font-bold tabular-nums text-brand-green">{fmt(link.availableBalance)}</p>
          {link.lastVerifiedAt && (
            <p className="text-xs text-brand-secondary mt-0.5">
              Last verified: {new Date(link.lastVerifiedAt).toLocaleDateString()}
            </p>
          )}
        </div>
      )}

      <div className="mt-4 flex gap-2">
        {!isVerified && (
          <button
            onClick={handleVerify}
            disabled={busy}
            className="flex items-center gap-2 bg-brand-green text-black text-sm font-semibold px-4 py-2 rounded-xl hover:bg-brand-green/90 transition-colors disabled:opacity-50"
          >
            <Shield className="w-3.5 h-3.5" />
            {busy ? 'Verifying…' : 'Verify Account'}
          </button>
        )}
        <button
          onClick={handleUnlink}
          disabled={busy}
          className="flex items-center gap-2 text-red-400 hover:text-red-300 text-sm px-3 py-2 rounded-xl hover:bg-red-500/10 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" /> Unlink
        </button>
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function FundsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [links, setLinks] = useState<BankLink[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  async function fetchLinks() {
    const r = await fetch('/api/funds')
    const data = await r.json()
    setLinks(data)
    setLoading(false)
  }

  useEffect(() => {
    if (status === 'authenticated') fetchLinks()
  }, [status])

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-brand-green border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!session) return null

  const verifiedLinks = links.filter(l => l.verificationStatus === 'verified')
  const totalVerified = verifiedLinks.reduce((s, l) => s + (l.availableBalance ?? 0), 0)

  return (
    <div className="min-h-screen pt-16 bg-brand-bg">
      {/* Header */}
      <div className="bg-brand-card border-b border-brand-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-brand-green/10 border border-brand-green/20 flex items-center justify-center">
                <Landmark size={16} className="text-brand-green" />
              </div>
              <div>
                <h1 className="font-grotesk font-bold text-xl text-brand-offwhite">Fund Verification</h1>
                <p className="text-brand-secondary text-sm">Link and verify your bank account to unlock bidding</p>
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

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        {/* Verified summary */}
        {verifiedLinks.length > 0 && (
          <div className="border-2 border-brand-green/30 rounded-2xl bg-brand-green/5 p-6">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle2 className="w-5 h-5 text-brand-green" />
              <span className="font-semibold text-brand-green">Funds Verified</span>
            </div>
            <p className="text-3xl font-bold tabular-nums text-brand-green">{fmt(totalVerified)}</p>
            <p className="text-xs text-brand-secondary mt-0.5">
              Verified purchasing power across {verifiedLinks.length} account{verifiedLinks.length !== 1 ? 's' : ''}
            </p>
          </div>
        )}

        {/* Accounts list */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-grotesk font-semibold text-brand-offwhite">Linked Accounts</h2>
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 bg-brand-green text-black text-sm font-semibold px-4 py-2 rounded-xl hover:bg-brand-green/90 transition-colors"
            >
              <Plus className="w-4 h-4" /> Link Bank Account
            </button>
          </div>

          {links.length === 0 ? (
            <div className="border border-dashed border-brand-border rounded-2xl py-16 text-center">
              <Landmark size={36} className="mx-auto text-brand-secondary mb-3 opacity-50" />
              <p className="text-brand-offwhite font-medium">No bank accounts linked</p>
              <p className="text-sm text-brand-secondary mt-1 mb-4">
                Link a bank account to verify your funds and start bidding.
              </p>
              <button
                onClick={() => setShowModal(true)}
                className="flex items-center gap-2 mx-auto bg-brand-green text-black text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-brand-green/90 transition-colors"
              >
                <Plus className="w-4 h-4" /> Link Your First Account
              </button>
            </div>
          ) : (
            links.map(link => (
              <BankCard key={link.id} link={link} onRefresh={fetchLinks} />
            ))
          )}
        </div>

        {/* Explainer */}
        <div className="border border-brand-border rounded-2xl p-6 text-sm text-brand-secondary space-y-2">
          <p className="font-semibold text-brand-offwhite">How fund verification works</p>
          <p>1. Select your bank from our supported institutions</p>
          <p>2. Choose your account type (checking or savings)</p>
          <p>3. We securely connect and verify your account balance</p>
          <p>4. Your verified purchasing power unlocks bidding privileges</p>
          <p className="mt-2 text-xs border-t border-brand-border pt-3">
            Fund verification is required to place bids on Unlistd. Your bank details are encrypted and never shared with sellers.
          </p>
        </div>
      </div>

      {showModal && (
        <LinkBankModal onClose={() => setShowModal(false)} onLinked={fetchLinks} />
      )}
    </div>
  )
}
