'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { X, TrendingUp, AlertCircle, Check } from 'lucide-react'
import { z } from 'zod'

interface BidModalProps {
  isOpen: boolean
  onClose: () => void
  listingId: string
  currentBid: number
  address: string
  onBidPlaced: (amount: number) => void
}

const bidSchema = z.object({
  amount: z.number().min(1),
})

export function BidModal({ isOpen, onClose, listingId, currentBid, address, onBidPlaced }: BidModalProps) {
  const { data: session } = useSession()
  const router = useRouter()
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const minBid = currentBid + 1000
  const suggestedBids = [
    minBid,
    currentBid + 5000,
    currentBid + 10000,
    currentBid + 25000,
  ]

  if (!isOpen) return null

  const handleSubmit = async (bidAmount?: number) => {
    if (!session) {
      router.push('/login')
      return
    }

    const finalAmount = bidAmount || parseFloat(amount.replace(/[^0-9.]/g, ''))

    if (!finalAmount || isNaN(finalAmount)) {
      setError('Please enter a valid bid amount.')
      return
    }

    if (finalAmount <= currentBid) {
      setError(`Bid must be higher than current bid of $${currentBid.toLocaleString()}`)
      return
    }

    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/bids', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ listingId, amount: finalAmount }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Failed to place bid.')
        return
      }

      setSuccess(true)
      setTimeout(() => {
        onBidPlaced(finalAmount)
        setSuccess(false)
        setAmount('')
      }, 1500)
    } catch (e) {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-brand-card border border-brand-border rounded-2xl w-full max-w-md shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-brand-border">
          <div>
            <h2 className="font-grotesk font-bold text-xl text-brand-offwhite">Place Your Bid</h2>
            <p className="text-sm text-brand-secondary mt-0.5 truncate max-w-[280px]">{address}</p>
          </div>
          <button onClick={onClose} className="p-2 text-brand-secondary hover:text-brand-offwhite transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {success ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-full bg-brand-green/20 border border-brand-green/30 flex items-center justify-center mx-auto mb-4">
                <Check size={28} className="text-brand-green" />
              </div>
              <h3 className="font-grotesk font-semibold text-xl text-brand-offwhite mb-2">Bid Placed!</h3>
              <p className="text-brand-secondary text-sm">You're currently the highest bidder.</p>
            </div>
          ) : (
            <>
              {/* Current bid info */}
              <div className="bg-brand-bg rounded-xl p-4 flex items-center justify-between">
                <div>
                  <div className="text-xs text-brand-secondary mb-1">Current Bid</div>
                  <div className="font-grotesk font-bold text-xl text-brand-offwhite">${currentBid.toLocaleString()}</div>
                </div>
                <TrendingUp size={24} className="text-brand-green" />
              </div>

              {/* Quick bid buttons */}
              <div>
                <p className="text-xs text-brand-secondary mb-3">Quick bid amounts</p>
                <div className="grid grid-cols-2 gap-2">
                  {suggestedBids.map((bid) => (
                    <button
                      key={bid}
                      onClick={() => handleSubmit(bid)}
                      disabled={loading}
                      className="border border-brand-border hover:border-brand-green/50 hover:bg-brand-green/10 rounded-xl py-3 text-sm font-medium text-brand-offwhite transition-colors disabled:opacity-50"
                    >
                      ${bid.toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom amount */}
              <div>
                <p className="text-xs text-brand-secondary mb-2">Or enter custom amount</p>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-secondary font-medium">$</span>
                  <input
                    type="number"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    placeholder={minBid.toString()}
                    min={minBid}
                    className="w-full bg-brand-bg border border-brand-border rounded-xl pl-8 pr-4 py-3 text-brand-offwhite placeholder-brand-secondary/50 focus:outline-none focus:border-brand-green/50 text-lg font-medium"
                  />
                </div>
                {amount && parseFloat(amount) <= currentBid && (
                  <p className="text-xs text-red-400 mt-1">Bid must be higher than current bid</p>
                )}
              </div>

              {error && (
                <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-sm text-red-400">
                  <AlertCircle size={14} />
                  {error}
                </div>
              )}

              <button
                onClick={() => handleSubmit()}
                disabled={loading || !amount}
                className="w-full bg-brand-green text-black font-semibold py-4 rounded-xl text-lg hover:bg-brand-green/90 transition-colors disabled:opacity-50 shadow-lg shadow-brand-green/20"
              >
                {loading ? 'Placing Bid...' : `Place Bid — $${parseFloat(amount || '0').toLocaleString()}`}
              </button>

              <p className="text-xs text-brand-secondary text-center">
                By placing a bid, you agree to our auction terms. All bids are binding.
                Earnest money is already on deposit.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
