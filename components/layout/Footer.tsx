import Link from 'next/link'
import { Logo } from '@/components/ui/Logo'
import { Twitter, Instagram, Linkedin } from 'lucide-react'

export function Footer() {
  return (
    <footer className="border-t border-brand-border bg-brand-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <Logo size="lg" />
            <p className="mt-4 text-brand-secondary text-sm leading-relaxed max-w-sm">
              The housing market, finally free. Buy and sell homes through transparent auctions — no agents, no games, no surprises.
            </p>
            <div className="flex gap-4 mt-6">
              <a href="#" className="text-brand-secondary hover:text-brand-offwhite transition-colors">
                <Twitter size={18} />
              </a>
              <a href="#" className="text-brand-secondary hover:text-brand-offwhite transition-colors">
                <Instagram size={18} />
              </a>
              <a href="#" className="text-brand-secondary hover:text-brand-offwhite transition-colors">
                <Linkedin size={18} />
              </a>
            </div>
          </div>

          {/* Buyers */}
          <div>
            <h4 className="text-sm font-semibold text-brand-offwhite mb-4">For Buyers</h4>
            <ul className="space-y-3">
              <li><Link href="/listings" className="text-sm text-brand-secondary hover:text-brand-offwhite transition-colors">Browse Listings</Link></li>
              <li><Link href="/register/bidder" className="text-sm text-brand-secondary hover:text-brand-offwhite transition-colors">Register to Bid</Link></li>
              <li><Link href="/how-it-works" className="text-sm text-brand-secondary hover:text-brand-offwhite transition-colors">How It Works</Link></li>
              <li><Link href="/faq" className="text-sm text-brand-secondary hover:text-brand-offwhite transition-colors">FAQ</Link></li>
            </ul>
          </div>

          {/* Sellers */}
          <div>
            <h4 className="text-sm font-semibold text-brand-offwhite mb-4">For Sellers</h4>
            <ul className="space-y-3">
              <li><Link href="/sell" className="text-sm text-brand-secondary hover:text-brand-offwhite transition-colors">List Your Home</Link></li>
              <li><Link href="/sell#pricing" className="text-sm text-brand-secondary hover:text-brand-offwhite transition-colors">Our Fee Structure</Link></li>
              <li><Link href="/sell#process" className="text-sm text-brand-secondary hover:text-brand-offwhite transition-colors">The Process</Link></li>
              <li><Link href="/sell#faq" className="text-sm text-brand-secondary hover:text-brand-offwhite transition-colors">Seller FAQ</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-brand-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-brand-secondary">
            © 2024 Unlistd, Inc. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link href="/privacy" className="text-xs text-brand-secondary hover:text-brand-offwhite transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="text-xs text-brand-secondary hover:text-brand-offwhite transition-colors">Terms of Service</Link>
            <Link href="/contact" className="text-xs text-brand-secondary hover:text-brand-offwhite transition-colors">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
