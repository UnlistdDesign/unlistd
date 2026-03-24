'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import {
  MapPin, Home, Camera, Lock, Calendar, User,
  ChevronRight, ChevronLeft, Check, Upload, AlertCircle
} from 'lucide-react'
import { Footer } from '@/components/layout/Footer'

const steps = [
  { id: 1, title: 'Property Address', icon: MapPin },
  { id: 2, title: 'Property Details', icon: Home },
  { id: 3, title: 'Photos', icon: Camera },
  { id: 4, title: 'Reserve Price', icon: Lock },
  { id: 5, title: 'Auction Date', icon: Calendar },
  { id: 6, title: 'Contact Info', icon: User },
]

const step1Schema = z.object({
  address: z.string().min(5, 'Please enter a full address'),
  city: z.string().min(2, 'City required'),
  state: z.string().length(2, 'Use 2-letter state code'),
  zip: z.string().min(5, 'Valid ZIP required'),
})

const step2Schema = z.object({
  beds: z.number().int().min(0, 'Required').max(20),
  baths: z.number().min(0, 'Required').max(20),
  sqft: z.number().int().min(100, 'Must be at least 100 sqft'),
  yearBuilt: z.number().int().min(1800).max(new Date().getFullYear()),
  type: z.enum(['SINGLE_FAMILY', 'CONDO', 'TOWNHOUSE', 'MULTI_FAMILY', 'LAND']),
  description: z.string().min(50, 'Please write at least 50 characters'),
})

export default function SellPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState<any>({})
  const [photos, setPhotos] = useState<File[]>([])
  const [reservePrice, setReservePrice] = useState(500000)
  const [auctionDate, setAuctionDate] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [dragOver, setDragOver] = useState(false)

  const { register: reg1, handleSubmit: hs1, formState: { errors: e1 } } = useForm({
    resolver: zodResolver(step1Schema),
    defaultValues: formData,
  })
  const { register: reg2, handleSubmit: hs2, formState: { errors: e2 } } = useForm({
    resolver: zodResolver(step2Schema),
    defaultValues: { beds: 3, baths: 2, sqft: 1500, yearBuilt: 2000, type: 'SINGLE_FAMILY', description: '', ...formData },
  })

  const nextStep = (data: any) => {
    setFormData((prev: any) => ({ ...prev, ...data }))
    setCurrentStep(s => s + 1)
  }

  const prevStep = () => setCurrentStep(s => s - 1)

  const handlePhotoDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'))
    setPhotos(prev => [...prev, ...files].slice(0, 30))
  }

  const handlePhotoInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files)
      setPhotos(prev => [...prev, ...files].slice(0, 30))
    }
  }

  // Get next Sundays
  const getNextSundays = () => {
    const sundays: Date[] = []
    const d = new Date()
    d.setDate(d.getDate() + (7 - d.getDay()) % 7 || 7)
    for (let i = 0; i < 6; i++) {
      sundays.push(new Date(d))
      d.setDate(d.getDate() + 7)
    }
    return sundays
  }

  const handleFinalSubmit = async (contactData: any) => {
    if (!session) {
      router.push('/login?redirect=/sell')
      return
    }

    setSubmitting(true)
    const payload = {
      ...formData,
      ...contactData,
      reservePrice,
      auctionStart: auctionDate,
      beds: parseInt(formData.beds),
      baths: parseFloat(formData.baths),
      sqft: parseInt(formData.sqft),
      yearBuilt: parseInt(formData.yearBuilt),
    }

    try {
      const res = await fetch('/api/listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (res.ok) {
        setSubmitted(true)
      }
    } catch (e) {
      // Show error
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div className="w-20 h-20 rounded-full bg-brand-green/20 border border-brand-green/30 flex items-center justify-center mx-auto mb-6">
            <Check size={36} className="text-brand-green" />
          </div>
          <h1 className="font-grotesk font-bold text-3xl text-brand-offwhite mb-4">You're Submitted!</h1>
          <p className="text-brand-secondary mb-8">
            Your listing is under review. We'll verify your information and get your auction live within 24 hours.
            You'll receive an email confirmation shortly.
          </p>
          <button
            onClick={() => router.push('/listings')}
            className="bg-brand-green text-black font-semibold px-8 py-4 rounded-xl hover:bg-brand-green/90 transition-colors"
          >
            Browse Active Auctions
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pt-16">
      {/* Header */}
      <div className="bg-brand-card border-b border-brand-border">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
          <h1 className="font-grotesk font-bold text-3xl text-brand-offwhite mb-2">List Your Home</h1>
          <p className="text-brand-secondary">Free to list. No commission. Sell in 14 days.</p>
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="bg-brand-bg border-b border-brand-border sticky top-16 z-40">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center gap-1 overflow-x-auto pb-1">
            {steps.map((step, idx) => {
              const Icon = step.icon
              const isCompleted = currentStep > step.id
              const isCurrent = currentStep === step.id

              return (
                <div key={step.id} className="flex items-center flex-shrink-0">
                  <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                    isCurrent ? 'bg-brand-green/20 text-brand-green' :
                    isCompleted ? 'text-brand-green' :
                    'text-brand-secondary'
                  }`}>
                    {isCompleted ? (
                      <Check size={14} />
                    ) : (
                      <Icon size={14} />
                    )}
                    <span className={`hidden sm:block ${isCurrent ? 'font-medium' : ''}`}>{step.title}</span>
                    <span className="sm:hidden font-medium">{step.id}</span>
                  </div>
                  {idx < steps.length - 1 && (
                    <ChevronRight size={14} className="text-brand-border mx-1" />
                  )}
                </div>
              )
            })}
          </div>

          {/* Progress bar */}
          <div className="mt-3 h-1 bg-brand-border rounded-full overflow-hidden">
            <div
              className="h-full bg-brand-green rounded-full transition-all duration-500"
              style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Form Content */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">

        {/* Step 1: Address */}
        {currentStep === 1 && (
          <form onSubmit={hs1(nextStep)} className="space-y-6">
            <div>
              <h2 className="font-grotesk font-bold text-2xl text-brand-offwhite mb-2">What's the address?</h2>
              <p className="text-brand-secondary">We'll use this to set up your listing and confirm the property details.</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm text-brand-secondary mb-2">Street Address *</label>
                <input
                  {...reg1('address')}
                  placeholder="1234 Oak Street"
                  className="w-full bg-brand-card border border-brand-border rounded-xl px-4 py-3 text-brand-offwhite placeholder-brand-secondary/50 focus:outline-none focus:border-brand-green/50"
                />
                {e1.address?.message && <p className="text-red-400 text-xs mt-1">{String(e1.address.message)}</p>}
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-3 sm:col-span-1">
                  <label className="block text-sm text-brand-secondary mb-2">City *</label>
                  <input
                    {...reg1('city')}
                    placeholder="Austin"
                    className="w-full bg-brand-card border border-brand-border rounded-xl px-4 py-3 text-brand-offwhite placeholder-brand-secondary/50 focus:outline-none focus:border-brand-green/50"
                  />
                  {e1.city?.message && <p className="text-red-400 text-xs mt-1">{String(e1.city.message)}</p>}
                </div>
                <div>
                  <label className="block text-sm text-brand-secondary mb-2">State *</label>
                  <input
                    {...reg1('state')}
                    placeholder="TX"
                    maxLength={2}
                    className="w-full bg-brand-card border border-brand-border rounded-xl px-4 py-3 text-brand-offwhite placeholder-brand-secondary/50 focus:outline-none focus:border-brand-green/50 uppercase"
                  />
                  {e1.state?.message && <p className="text-red-400 text-xs mt-1">{String(e1.state.message)}</p>}
                </div>
                <div>
                  <label className="block text-sm text-brand-secondary mb-2">ZIP *</label>
                  <input
                    {...reg1('zip')}
                    placeholder="78704"
                    className="w-full bg-brand-card border border-brand-border rounded-xl px-4 py-3 text-brand-offwhite placeholder-brand-secondary/50 focus:outline-none focus:border-brand-green/50"
                  />
                  {e1.zip?.message && <p className="text-red-400 text-xs mt-1">{String(e1.zip.message)}</p>}
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button type="submit" className="bg-brand-green text-black font-semibold px-8 py-3 rounded-xl hover:bg-brand-green/90 transition-colors flex items-center gap-2">
                Continue <ChevronRight size={18} />
              </button>
            </div>
          </form>
        )}

        {/* Step 2: Property Details */}
        {currentStep === 2 && (
          <form onSubmit={hs2(nextStep)} className="space-y-6">
            <div>
              <h2 className="font-grotesk font-bold text-2xl text-brand-offwhite mb-2">Property Details</h2>
              <p className="text-brand-secondary">Tell buyers what they need to know.</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm text-brand-secondary mb-2">Beds *</label>
                <input type="number" {...reg2('beds', { valueAsNumber: true })} min={0} max={20} className="w-full bg-brand-card border border-brand-border rounded-xl px-4 py-3 text-brand-offwhite focus:outline-none focus:border-brand-green/50" />
                {e2.beds?.message && <p className="text-red-400 text-xs mt-1">{String(e2.beds.message)}</p>}
              </div>
              <div>
                <label className="block text-sm text-brand-secondary mb-2">Baths *</label>
                <input type="number" {...reg2('baths', { valueAsNumber: true })} min={0} max={20} step="0.5" className="w-full bg-brand-card border border-brand-border rounded-xl px-4 py-3 text-brand-offwhite focus:outline-none focus:border-brand-green/50" />
                {e2.baths?.message && <p className="text-red-400 text-xs mt-1">{String(e2.baths.message)}</p>}
              </div>
              <div>
                <label className="block text-sm text-brand-secondary mb-2">Sqft *</label>
                <input type="number" {...reg2('sqft', { valueAsNumber: true })} min={100} className="w-full bg-brand-card border border-brand-border rounded-xl px-4 py-3 text-brand-offwhite focus:outline-none focus:border-brand-green/50" />
                {e2.sqft?.message && <p className="text-red-400 text-xs mt-1">{String(e2.sqft.message)}</p>}
              </div>
              <div>
                <label className="block text-sm text-brand-secondary mb-2">Year Built</label>
                <input type="number" {...reg2('yearBuilt', { valueAsNumber: true })} min={1800} max={2025} className="w-full bg-brand-card border border-brand-border rounded-xl px-4 py-3 text-brand-offwhite focus:outline-none focus:border-brand-green/50" />
              </div>
            </div>

            <div>
              <label className="block text-sm text-brand-secondary mb-2">Property Type *</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  { value: 'SINGLE_FAMILY', label: '🏡 Single Family' },
                  { value: 'CONDO', label: '🏢 Condo' },
                  { value: 'TOWNHOUSE', label: '🏘️ Townhouse' },
                  { value: 'MULTI_FAMILY', label: '🏗️ Multi-Family' },
                  { value: 'LAND', label: '🌳 Land' },
                ].map(({ value, label }) => (
                  <label key={value} className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" {...reg2('type')} value={value} className="sr-only" />
                    <div className="w-full border border-brand-border rounded-xl px-4 py-3 text-sm text-brand-secondary hover:border-brand-green/30 cursor-pointer text-center">
                      {label}
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm text-brand-secondary mb-2">Description * <span className="text-brand-secondary/50">(min 50 characters)</span></label>
              <textarea
                {...reg2('description')}
                rows={5}
                placeholder="Describe your home — its best features, recent updates, neighborhood, and anything that makes it special..."
                className="w-full bg-brand-card border border-brand-border rounded-xl px-4 py-3 text-brand-offwhite placeholder-brand-secondary/50 focus:outline-none focus:border-brand-green/50 resize-none"
              />
              {e2.description?.message && <p className="text-red-400 text-xs mt-1">{String(e2.description.message)}</p>}
            </div>

            <div className="flex justify-between">
              <button type="button" onClick={prevStep} className="flex items-center gap-2 text-brand-secondary hover:text-brand-offwhite transition-colors">
                <ChevronLeft size={18} /> Back
              </button>
              <button type="submit" className="bg-brand-green text-black font-semibold px-8 py-3 rounded-xl hover:bg-brand-green/90 transition-colors flex items-center gap-2">
                Continue <ChevronRight size={18} />
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Photos */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-grotesk font-bold text-2xl text-brand-offwhite mb-2">Upload Photos</h2>
              <p className="text-brand-secondary">Minimum 10 photos required. Great photos = higher bids. Drag to reorder.</p>
            </div>

            <div
              onDragOver={e => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handlePhotoDrop}
              className={`border-2 border-dashed rounded-2xl p-12 text-center transition-colors ${
                dragOver ? 'border-brand-green bg-brand-green/5' : 'border-brand-border hover:border-brand-green/30'
              }`}
            >
              <Upload size={40} className="text-brand-secondary mx-auto mb-4" />
              <p className="text-brand-offwhite font-medium mb-2">Drop photos here</p>
              <p className="text-brand-secondary text-sm mb-4">or</p>
              <label className="bg-brand-green text-black font-medium px-6 py-3 rounded-xl cursor-pointer hover:bg-brand-green/90 transition-colors">
                Select Photos
                <input type="file" multiple accept="image/*" onChange={handlePhotoInput} className="sr-only" />
              </label>
              <p className="text-xs text-brand-secondary mt-4">JPG, PNG, HEIC • Max 30 photos • 10 minimum</p>
            </div>

            {photos.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm text-brand-offwhite font-medium">{photos.length} photo{photos.length !== 1 ? 's' : ''} selected</p>
                  {photos.length < 10 && (
                    <p className="text-xs text-orange-400 flex items-center gap-1">
                      <AlertCircle size={12} />
                      {10 - photos.length} more needed
                    </p>
                  )}
                  {photos.length >= 10 && (
                    <p className="text-xs text-brand-green flex items-center gap-1">
                      <Check size={12} />
                      Minimum met
                    </p>
                  )}
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {photos.map((file, idx) => (
                    <div key={idx} className="relative aspect-square rounded-xl overflow-hidden bg-brand-border group">
                      <img
                        src={URL.createObjectURL(file)}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                      {idx === 0 && (
                        <div className="absolute top-2 left-2 bg-brand-green text-black text-xs font-medium px-2 py-0.5 rounded-full">Primary</div>
                      )}
                      <button
                        onClick={() => setPhotos(prev => prev.filter((_, i) => i !== idx))}
                        className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-between">
              <button onClick={prevStep} className="flex items-center gap-2 text-brand-secondary hover:text-brand-offwhite transition-colors">
                <ChevronLeft size={18} /> Back
              </button>
              <button
                onClick={() => photos.length >= 10 ? setCurrentStep(4) : null}
                disabled={photos.length < 10}
                className="bg-brand-green text-black font-semibold px-8 py-3 rounded-xl hover:bg-brand-green/90 transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                Continue <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Reserve Price */}
        {currentStep === 4 && (
          <div className="space-y-8">
            <div>
              <h2 className="font-grotesk font-bold text-2xl text-brand-offwhite mb-2">Set Your Reserve Price</h2>
              <p className="text-brand-secondary">The minimum price you'll accept. It's completely confidential — buyers never see it.</p>
            </div>

            <div className="bg-brand-card border border-brand-green/20 rounded-2xl p-8 text-center">
              <p className="text-brand-secondary text-sm mb-2">Your Reserve Price</p>
              <div className="text-5xl font-grotesk font-bold text-brand-offwhite mb-6">
                ${reservePrice.toLocaleString()}
              </div>
              <input
                type="range"
                min={100000}
                max={5000000}
                step={5000}
                value={reservePrice}
                onChange={e => setReservePrice(parseInt(e.target.value))}
                className="w-full accent-brand-green"
              />
              <div className="flex justify-between text-xs text-brand-secondary mt-2">
                <span>$100K</span>
                <span>$5M</span>
              </div>
            </div>

            <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-4">
              <h3 className="font-grotesk font-semibold text-brand-offwhite flex items-center gap-2">
                <Lock size={16} className="text-brand-green" />
                How confidential reserves work
              </h3>
              {[
                'Buyers never see your reserve price — only you and Unlistd admins know it.',
                'If bidding exceeds your reserve, the auction ends with a binding sale at the highest bid.',
                'If bidding doesn\'t reach your reserve, you\'re not obligated to sell.',
                'You can adjust your reserve up to 24 hours before auction start.',
              ].map((point, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-brand-green/20 text-brand-green text-xs flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</div>
                  <p className="text-sm text-brand-secondary">{point}</p>
                </div>
              ))}
            </div>

            <div className="flex justify-between">
              <button onClick={prevStep} className="flex items-center gap-2 text-brand-secondary hover:text-brand-offwhite transition-colors">
                <ChevronLeft size={18} /> Back
              </button>
              <button
                onClick={() => { setFormData((p: any) => ({ ...p, reservePrice })); setCurrentStep(5) }}
                className="bg-brand-green text-black font-semibold px-8 py-3 rounded-xl hover:bg-brand-green/90 transition-colors flex items-center gap-2"
              >
                Continue <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}

        {/* Step 5: Auction Date */}
        {currentStep === 5 && (
          <div className="space-y-8">
            <div>
              <h2 className="font-grotesk font-bold text-2xl text-brand-offwhite mb-2">Choose Auction Start Date</h2>
              <p className="text-brand-secondary">All auctions start on Sundays at 12:00 PM Central. They run for 14 days.</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {getNextSundays().map((sunday) => {
                const dateStr = sunday.toISOString().split('T')[0]
                const isSelected = auctionDate === dateStr
                return (
                  <button
                    key={dateStr}
                    onClick={() => setAuctionDate(dateStr)}
                    className={`border rounded-2xl p-4 text-center transition-colors ${
                      isSelected
                        ? 'border-brand-green bg-brand-green/10 text-brand-green'
                        : 'border-brand-border hover:border-brand-green/30 text-brand-secondary hover:text-brand-offwhite'
                    }`}
                  >
                    <div className="text-xs mb-1">{sunday.toLocaleDateString('en-US', { month: 'short' })}</div>
                    <div className="font-grotesk font-bold text-2xl">{sunday.getDate()}</div>
                    <div className="text-xs mt-1">Sunday</div>
                    {isSelected && <div className="text-xs mt-2 text-brand-green">✓ Selected</div>}
                  </button>
                )
              })}
            </div>

            <div className="flex justify-between">
              <button onClick={prevStep} className="flex items-center gap-2 text-brand-secondary hover:text-brand-offwhite transition-colors">
                <ChevronLeft size={18} /> Back
              </button>
              <button
                onClick={() => { setFormData((p: any) => ({ ...p, auctionStart: auctionDate })); setCurrentStep(6) }}
                disabled={!auctionDate}
                className="bg-brand-green text-black font-semibold px-8 py-3 rounded-xl hover:bg-brand-green/90 transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                Continue <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}

        {/* Step 6: Contact Info */}
        {currentStep === 6 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-grotesk font-bold text-2xl text-brand-offwhite mb-2">Almost there.</h2>
              <p className="text-brand-secondary">Final step — your contact info so we can reach you.</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm text-brand-secondary mb-2">Full Name *</label>
                <input
                  id="name"
                  placeholder="Your full name"
                  className="w-full bg-brand-card border border-brand-border rounded-xl px-4 py-3 text-brand-offwhite placeholder-brand-secondary/50 focus:outline-none focus:border-brand-green/50"
                />
              </div>
              <div>
                <label className="block text-sm text-brand-secondary mb-2">Email *</label>
                <input
                  id="email"
                  type="email"
                  defaultValue={session?.user?.email || ''}
                  placeholder="you@example.com"
                  className="w-full bg-brand-card border border-brand-border rounded-xl px-4 py-3 text-brand-offwhite placeholder-brand-secondary/50 focus:outline-none focus:border-brand-green/50"
                />
              </div>
              <div>
                <label className="block text-sm text-brand-secondary mb-2">Phone *</label>
                <input
                  id="phone"
                  type="tel"
                  placeholder="(555) 555-5555"
                  className="w-full bg-brand-card border border-brand-border rounded-xl px-4 py-3 text-brand-offwhite placeholder-brand-secondary/50 focus:outline-none focus:border-brand-green/50"
                />
              </div>
            </div>

            {/* Summary */}
            <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-3">
              <h3 className="font-grotesk font-semibold text-brand-offwhite mb-4">Listing Summary</h3>
              {[
                { label: 'Address', value: `${formData.address}, ${formData.city}, ${formData.state}` },
                { label: 'Property', value: `${formData.beds}bd / ${formData.baths}ba / ${formData.sqft?.toLocaleString()} sqft` },
                { label: 'Reserve Price', value: `$${reservePrice.toLocaleString()} (confidential)` },
                { label: 'Auction Start', value: auctionDate || 'Not selected' },
                { label: 'Photos', value: `${photos.length} uploaded` },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between text-sm">
                  <span className="text-brand-secondary">{label}</span>
                  <span className="text-brand-offwhite font-medium">{value}</span>
                </div>
              ))}
            </div>

            <div className="flex items-start gap-3">
              <input type="checkbox" id="terms" className="mt-1 accent-brand-green" />
              <label htmlFor="terms" className="text-sm text-brand-secondary cursor-pointer">
                I agree to the <span className="text-brand-green">Terms of Service</span> and confirm I own this property and have the right to auction it.
              </label>
            </div>

            <div className="flex justify-between">
              <button onClick={prevStep} className="flex items-center gap-2 text-brand-secondary hover:text-brand-offwhite transition-colors">
                <ChevronLeft size={18} /> Back
              </button>
              <button
                onClick={() => handleFinalSubmit({})}
                disabled={submitting}
                className="bg-brand-green text-black font-semibold px-8 py-4 rounded-xl hover:bg-brand-green/90 transition-colors disabled:opacity-50 text-lg flex items-center gap-2"
              >
                {submitting ? 'Submitting...' : 'Submit Listing'} <Check size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}
