'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { Menu, X, ChevronDown, Bell, User } from 'lucide-react'
import { Logo } from '@/components/ui/Logo'

export function Navbar() {
  const { data: session } = useSession()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-brand-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex-shrink-0">
            <Logo />
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            <Link href="/listings" className="text-sm text-brand-secondary hover:text-brand-offwhite transition-colors">
              Browse Homes
            </Link>
            <Link href="/sell" className="text-sm text-brand-secondary hover:text-brand-offwhite transition-colors">
              Sell Your Home
            </Link>
            <Link href="/how-it-works" className="text-sm text-brand-secondary hover:text-brand-offwhite transition-colors">
              How It Works
            </Link>
          </div>

          {/* Desktop auth */}
          <div className="hidden md:flex items-center gap-3">
            {session ? (
              <div className="flex items-center gap-3">
                <button className="p-2 text-brand-secondary hover:text-brand-offwhite transition-colors">
                  <Bell size={18} />
                </button>
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 text-sm text-brand-secondary hover:text-brand-offwhite transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-brand-green/20 border border-brand-green/30 flex items-center justify-center">
                      <span className="text-brand-green text-xs font-medium">
                        {session.user?.name?.[0] || session.user?.email?.[0] || 'U'}
                      </span>
                    </div>
                    <ChevronDown size={14} />
                  </button>
                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-brand-card border border-brand-border rounded-xl shadow-2xl overflow-hidden">
                      <div className="px-4 py-3 border-b border-brand-border">
                        <p className="text-xs text-brand-secondary">Signed in as</p>
                        <p className="text-sm font-medium truncate">{session.user?.email}</p>
                      </div>
                      <Link
                        href="/dashboard"
                        className="block px-4 py-2.5 text-sm hover:bg-white/5 transition-colors"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        Dashboard
                      </Link>
                      <Link
                        href="/admin"
                        className="block px-4 py-2.5 text-sm hover:bg-white/5 transition-colors"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        Admin Panel
                      </Link>
                      <button
                        onClick={() => signOut()}
                        className="w-full text-left px-4 py-2.5 text-sm text-red-400 hover:bg-white/5 transition-colors border-t border-brand-border"
                      >
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm text-brand-secondary hover:text-brand-offwhite transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="bg-brand-green text-black text-sm font-medium px-4 py-2 rounded-lg hover:bg-brand-green/90 transition-colors"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 text-brand-secondary"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-brand-card border-t border-brand-border">
          <div className="px-4 py-4 space-y-3">
            <Link href="/listings" className="block text-sm py-2" onClick={() => setMobileOpen(false)}>Browse Homes</Link>
            <Link href="/sell" className="block text-sm py-2" onClick={() => setMobileOpen(false)}>Sell Your Home</Link>
            <Link href="/how-it-works" className="block text-sm py-2" onClick={() => setMobileOpen(false)}>How It Works</Link>
            <div className="pt-3 border-t border-brand-border space-y-2">
              {session ? (
                <>
                  <Link href="/dashboard" className="block text-sm py-2" onClick={() => setMobileOpen(false)}>Dashboard</Link>
                  <button onClick={() => signOut()} className="text-sm text-red-400">Sign Out</button>
                </>
              ) : (
                <>
                  <Link href="/login" className="block text-sm py-2">Sign In</Link>
                  <Link href="/register" className="block bg-brand-green text-black text-sm font-medium px-4 py-2 rounded-lg text-center">Get Started</Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}
