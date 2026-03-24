'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Shield, Upload, CreditCard, Check, AlertCircle, ChevronRight, Lock } from 'lucide-react'
import { Footer } from '@/components/layout/Footer'

export default function BidderRegistrationPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [submitted, setSubmitted] = useState(false)
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    dob: '',
    ssnLast4: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    docType: 'proof_of_funds',
    termsAccepted: false,
  })

  const handleSubmit = async () => {
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div className="w-20 h-20 rounded-full bg-orange-500/20 border border-orange-500/30 flex items-center justify-center mx-auto mb-6">
            <Shield size={36} className="text-orange-400" />
          </div>
          <h1 className="font-grotesk font-bold text-3xl text-brand-offwhite mb-4">Under Review</h1>
          <p className="text-brand-secondary mb-4">
            Your application is being reviewed by our team. We typically approve bidders within 24 hours during business days.
          </p>
          <div className="bg-brand-card border border-brand-border rounded-xl p-6 text-left mb-8">
            <h3 className="font-medium text-brand-offwhite mb-3">What happens next?</h3>
            <div className="space-y-3">
              {[
                'We verify your identity and documents',
                'You\'ll receive an email once approved',
                'Log in and start bidding immediately',
                'Earnest money is charged only when you win',
              ].map((step, i) => (
                <div key={i} className="flex items-center gap-3 text-sm text-brand-secondary">
                  <div className="w-5 h-5 rounded-full bg-brand-green/20 text-brand-green text-xs flex items-center justify-center flex-shrink-0">{i + 1}</div>
                  {step}
                </div>
              ))}
            </div>
          </div>
          <button onClick={() => router.push('/listings')} className="bg-brand-green text-black font-semibold px-8 py-4 rounded-xl hover:bg-brand-green/90 transition-colors">
            Browse Listings While You Wait
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pt-16">
      <div className="bg-brand-card border-b border-brand-border">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-brand-green/20 flex items-center justify-center">
              <Shield size={20} className="text-brand-green" />
            </div>
            <div>
              <h1 className="font-grotesk font-bold text-2xl text-brand-offwhite">Bidder Registration</h1>
              <p className="text-brand-secondary text-sm">Pre-approval required to bid on all listings</p>
            </div>
          </div>

          {/* Steps */}
          <div className="flex gap-4 mt-6">
            {['Identity', 'Documents', 'Deposit', 'Terms'].map((s, i) => (
              <div key={s} className="flex items-center gap-2">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                  step > i + 1 ? 'bg-brand-green text-black' :
                  step === i + 1 ? 'bg-brand-green/20 text-brand-green border border-brand-green/30' :
                  'bg-brand-border text-brand-secondary'
                }`}>
                  {step > i + 1 ? <Check size={12} /> : i + 1}
                </div>
                <span className={`text-xs hidden sm:block ${step === i + 1 ? 'text-brand-offwhite' : 'text-brand-secondary'}`}>{s}</span>
                {i < 3 && <ChevronRight size={12} className="text-brand-border" />}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">

        {/* Step 1: Identity */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-grotesk font-bold text-xl text-brand-offwhite mb-1">Verify Your Identity</h2>
              <p className="text-brand-secondary text-sm">Required by law for real estate transactions. All data encrypted and secure.</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-brand-secondary mb-2">First Name</label>
                <input
                  value={formData.firstName}
                  onChange={e => setFormData(f => ({ ...f, firstName: e.target.value }))}
                  className="w-full bg-brand-card border border-brand-border rounded-xl px-4 py-3 text-brand-offwhite focus:outline-none focus:border-brand-green/50"
                />
              </div>
              <div>
                <label className="block text-sm text-brand-secondary mb-2">Last Name</label>
                <input
                  value={formData.lastName}
                  onChange={e => setFormData(f => ({ ...f, lastName: e.target.value }))}
                  className="w-full bg-brand-card border border-brand-border rounded-xl px-4 py-3 text-brand-offwhite focus:outline-none focus:border-brand-green/50"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-brand-secondary mb-2">Date of Birth</label>
                <input
                  type="date"
                  value={formData.dob}
                  onChange={e => setFormData(f => ({ ...f, dob: e.target.value }))}
                  className="w-full bg-brand-card border border-brand-border rounded-xl px-4 py-3 text-brand-offwhite focus:outline-none focus:border-brand-green/50"
                />
              </div>
              <div>
                <label className="block text-sm text-brand-secondary mb-2">SSN Last 4 Digits</label>
                <div className="relative">
                  <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-secondary" />
                  <input
                    type="password"
                    maxLength={4}
                    value={formData.ssnLast4}
                    onChange={e => setFormData(f => ({ ...f, ssnLast4: e.target.value }))}
                    placeholder="••••"
                    className="w-full bg-brand-card border border-brand-border rounded-xl pl-9 pr-4 py-3 text-brand-offwhite focus:outline-none focus:border-brand-green/50"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-sm text-brand-secondary mb-2">Street Address</label>
                <input
                  value={formData.address}
                  onChange={e => setFormData(f => ({ ...f, address: e.target.value }))}
                  className="w-full bg-brand-card border border-brand-border rounded-xl px-4 py-3 text-brand-offwhite focus:outline-none focus:border-brand-green/50"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-1 sm:col-span-1">
                  <input
                    placeholder="City"
                    value={formData.city}
                    onChange={e => setFormData(f => ({ ...f, city: e.target.value }))}
                    className="w-full bg-brand-card border border-brand-border rounded-xl px-4 py-3 text-brand-offwhite focus:outline-none focus:border-brand-green/50"
                  />
                </div>
                <div>
                  <input
                    placeholder="ST"
                    maxLength={2}
                    value={formData.state}
                    onChange={e => setFormData(f => ({ ...f, state: e.target.value }))}
                    className="w-full bg-brand-card border border-brand-border rounded-xl px-4 py-3 text-brand-offwhite focus:outline-none focus:border-brand-green/50 uppercase"
                  />
                </div>
                <div>
                  <input
                    placeholder="ZIP"
                    value={formData.zip}
                    onChange={e => setFormData(f => ({ ...f, zip: e.target.value }))}
                    className="w-full bg-brand-card border border-brand-border rounded-xl px-4 py-3 text-brand-offwhite focus:outline-none focus:border-brand-green/50"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button onClick={() => setStep(2)} className="bg-brand-green text-black font-semibold px-8 py-3 rounded-xl hover:bg-brand-green/90 transition-colors flex items-center gap-2">
                Continue <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Documents */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-grotesk font-bold text-xl text-brand-offwhite mb-1">Upload Documents</h2>
              <p className="text-brand-secondary text-sm">Proof of funds or mortgage pre-approval required to bid on any listing.</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { value: 'proof_of_funds', label: '💰 Proof of Funds', desc: 'Bank statement or investment account showing sufficient funds' },
                { value: 'pre_approval', label: '🏦 Mortgage Pre-Approval', desc: 'Letter from lender showing approved amount' },
              ].map(({ value, label, desc }) => (
                <button
                  key={value}
                  onClick={() => setFormData(f => ({ ...f, docType: value }))}
                  className={`border rounded-2xl p-5 text-left transition-colors ${
                    formData.docType === value ? 'border-brand-green bg-brand-green/10' : 'border-brand-border hover:border-brand-green/30'
                  }`}
                >
                  <div className="text-lg mb-2">{label}</div>
                  <div className="text-xs text-brand-secondary">{desc}</div>
                </button>
              ))}
            </div>

            <div className="border-2 border-dashed border-brand-border rounded-2xl p-10 text-center hover:border-brand-green/30 transition-colors cursor-pointer">
              <Upload size={32} className="text-brand-secondary mx-auto mb-3" />
              <p className="text-brand-offwhite font-medium mb-1">Upload {formData.docType === 'pre_approval' ? 'Pre-Approval Letter' : 'Proof of Funds'}</p>
              <p className="text-brand-secondary text-sm mb-4">PDF, JPG, or PNG • Max 10MB</p>
              <label className="bg-brand-card border border-brand-border text-brand-offwhite text-sm font-medium px-5 py-2.5 rounded-xl cursor-pointer hover:border-brand-green/30 transition-colors">
                Select File
                <input type="file" accept=".pdf,.jpg,.png" className="sr-only" />
              </label>
            </div>

            <div className="flex justify-between">
              <button onClick={() => setStep(1)} className="text-brand-secondary hover:text-brand-offwhite transition-colors text-sm">← Back</button>
              <button onClick={() => setStep(3)} className="bg-brand-green text-black font-semibold px-8 py-3 rounded-xl hover:bg-brand-green/90 transition-colors flex items-center gap-2">
                Continue <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Earnest Deposit */}
        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-grotesk font-bold text-xl text-brand-offwhite mb-1">Earnest Money Deposit</h2>
              <p className="text-brand-secondary text-sm">A $5,000 refundable deposit is required to activate your bidding account. It's only charged if you win an auction and fail to close.</p>
            </div>

            <div className="bg-brand-green/10 border border-brand-green/20 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <CreditCard size={20} className="text-brand-green" />
                <span className="font-grotesk font-semibold text-brand-offwhite">$5,000 Earnest Deposit</span>
              </div>
              <div className="space-y-2 text-sm text-brand-secondary">
                <p>✓ Held securely in escrow — not charged until auction win</p>
                <p>✓ Fully refunded if you don't win any auctions</p>
                <p>✓ Applied to closing costs when you win</p>
                <p>✓ Only forfeited if you win but fail to close</p>
              </div>
            </div>

            {/* Stripe Payment Element Placeholder */}
            <div className="bg-brand-card border border-brand-border rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Lock size={14} className="text-brand-green" />
                <span className="text-sm text-brand-secondary">Secured by Stripe</span>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-brand-secondary mb-2">Card Number</label>
                  <div className="bg-brand-bg border border-brand-border rounded-xl px-4 py-3 text-brand-secondary text-sm">
                    [Stripe Payment Element loads here]
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-brand-secondary mb-2">Expiry</label>
                    <div className="bg-brand-bg border border-brand-border rounded-xl px-4 py-3 text-brand-secondary text-sm">MM / YY</div>
                  </div>
                  <div>
                    <label className="block text-xs text-brand-secondary mb-2">CVC</label>
                    <div className="bg-brand-bg border border-brand-border rounded-xl px-4 py-3 text-brand-secondary text-sm">•••</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-between">
              <button onClick={() => setStep(2)} className="text-brand-secondary hover:text-brand-offwhite transition-colors text-sm">← Back</button>
              <button onClick={() => setStep(4)} className="bg-brand-green text-black font-semibold px-8 py-3 rounded-xl hover:bg-brand-green/90 transition-colors flex items-center gap-2">
                Continue <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Terms */}
        {step === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-grotesk font-bold text-xl text-brand-offwhite mb-1">Terms & Agreement</h2>
              <p className="text-brand-secondary text-sm">Please review and accept the bidder terms.</p>
            </div>

            <div className="bg-brand-card border border-brand-border rounded-2xl p-6 max-h-64 overflow-y-auto text-sm text-brand-secondary space-y-3">
              <p><strong className="text-brand-offwhite">1. Binding Bids.</strong> All bids placed on Unlistd are legally binding. By bidding, you agree to purchase the property at your bid price if you are the winning bidder.</p>
              <p><strong className="text-brand-offwhite">2. Earnest Money.</strong> Your $5,000 earnest deposit is held in escrow and applied to closing costs upon winning. It is forfeited only if you win an auction and fail to complete the purchase without a contingency.</p>
              <p><strong className="text-brand-offwhite">3. Identity Verification.</strong> You confirm that all information provided is accurate and truthful. False information may result in account termination and legal action.</p>
              <p><strong className="text-brand-offwhite">4. Pre-Approval.</strong> Your financial documents are reviewed by Unlistd to confirm your ability to purchase. Approval may be revoked if circumstances change.</p>
              <p><strong className="text-brand-offwhite">5. 14-Day Close.</strong> Winning bidders are required to close within 14 days of auction end. Extensions may be granted at seller's discretion.</p>
              <p><strong className="text-brand-offwhite">6. Fees.</strong> Unlistd charges a 1% buyer's premium on winning bids. This is disclosed before each auction.</p>
            </div>

            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="terms"
                checked={formData.termsAccepted}
                onChange={e => setFormData(f => ({ ...f, termsAccepted: e.target.checked }))}
                className="mt-1 accent-brand-green w-4 h-4"
              />
              <label htmlFor="terms" className="text-sm text-brand-secondary cursor-pointer">
                I have read and agree to the Bidder Terms of Service, Auction Rules, and Unlistd Privacy Policy. I confirm I am 18+ and legally capable of entering into real estate contracts.
              </label>
            </div>

            <div className="flex justify-between">
              <button onClick={() => setStep(3)} className="text-brand-secondary hover:text-brand-offwhite transition-colors text-sm">← Back</button>
              <button
                onClick={handleSubmit}
                disabled={!formData.termsAccepted}
                className="bg-brand-green text-black font-semibold px-8 py-4 rounded-xl hover:bg-brand-green/90 transition-colors disabled:opacity-50 flex items-center gap-2 text-lg"
              >
                Submit Application <Check size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}
