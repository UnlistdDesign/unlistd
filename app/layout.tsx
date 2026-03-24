import type { Metadata } from 'next'
import './globals.css'
import { Providers } from '@/components/providers'
import { Navbar } from '@/components/layout/Navbar'

export const metadata: Metadata = {
  title: {
    default: 'Unlistd — The housing market, finally free.',
    template: '%s | Unlistd',
  },
  description: 'Buy and sell homes through transparent auctions. No agent fees. No games. Just real homes, real buyers, and fair prices.',
  keywords: ['real estate', 'home auction', 'no commission', 'sell home', 'buy home'],
  openGraph: {
    title: 'Unlistd — The housing market, finally free.',
    description: 'Buy and sell homes through transparent auctions. $0 commission. 14-day close.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-brand-bg text-brand-offwhite min-h-screen">
        <Providers>
          <Navbar />
          <main>{children}</main>
        </Providers>
      </body>
    </html>
  )
}
