import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { ListingDetailClient } from '@/components/listings/ListingDetailClient'
import { Footer } from '@/components/layout/Footer'

async function getListing(id: string) {
  try {
    const listing = await prisma.listing.findUnique({
      where: { id },
      include: {
        photos: { orderBy: { isPrimary: 'desc' } },
        documents: true,
        bids: {
          orderBy: { timestamp: 'desc' },
          include: {
            bidder: { select: { id: true, name: true } },
          },
        },
        comments: {
          where: { parentId: null },
          orderBy: { createdAt: 'desc' },
          include: {
            author: { select: { id: true, name: true, role: true } },
            replies: {
              include: { author: { select: { id: true, name: true, role: true } } },
              orderBy: { createdAt: 'asc' },
            },
          },
        },
        seller: { select: { id: true, name: true, verified: true } },
        _count: { select: { bids: true } },
      },
    })
    return listing
  } catch {
    return null
  }
}

// Mock listing for when DB isn't seeded yet
const mockListing = {
  id: 'mock-1',
  address: '2847 Barton Hills Drive',
  city: 'Austin',
  state: 'TX',
  zip: '78704',
  lat: 30.2428,
  lng: -97.7784,
  type: 'SINGLE_FAMILY',
  beds: 4,
  baths: 3,
  sqft: 2850,
  yearBuilt: 2008,
  description: "Stunning South Austin gem in the sought-after Barton Hills neighborhood. This meticulously maintained 4/3 features an open floor plan, chef's kitchen with quartz countertops, and a gorgeous backyard oasis with pool and outdoor kitchen. Walking distance to Barton Springs Pool and the Greenbelt. No HOA. Recent updates include new roof (2022), HVAC (2021), and full kitchen renovation.",
  reservePrice: 875000,
  currentBid: 892000,
  status: 'ACTIVE',
  auctionStart: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000),
  auctionEnd: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
  sellerId: 'seller-1',
  createdAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000),
  updatedAt: new Date(),
  seller: { id: 'seller-1', name: 'Marcus Thompson', verified: true },
  photos: [
    { id: 'p1', url: 'https://picsum.photos/seed/house1a/1200/800', isPrimary: true, caption: 'Front exterior', listingId: 'mock-1', uploadedById: 'seller-1', createdAt: new Date() },
    { id: 'p2', url: 'https://picsum.photos/seed/house1b/1200/800', isPrimary: false, caption: 'Living room', listingId: 'mock-1', uploadedById: 'seller-1', createdAt: new Date() },
    { id: 'p3', url: 'https://picsum.photos/seed/house1c/1200/800', isPrimary: false, caption: 'Kitchen', listingId: 'mock-1', uploadedById: 'seller-1', createdAt: new Date() },
    { id: 'p4', url: 'https://picsum.photos/seed/house1d/1200/800', isPrimary: false, caption: 'Master bedroom', listingId: 'mock-1', uploadedById: 'seller-1', createdAt: new Date() },
    { id: 'p5', url: 'https://picsum.photos/seed/house1e/1200/800', isPrimary: false, caption: 'Backyard pool', listingId: 'mock-1', uploadedById: 'seller-1', createdAt: new Date() },
    { id: 'p6', url: 'https://picsum.photos/seed/house1f/1200/800', isPrimary: false, caption: 'Dining area', listingId: 'mock-1', uploadedById: 'seller-1', createdAt: new Date() },
  ],
  documents: [
    { id: 'd1', url: '#', type: 'INSPECTION' as const, listingId: 'mock-1', uploadedAt: new Date() },
    { id: 'd2', url: '#', type: 'DISCLOSURE' as const, listingId: 'mock-1', uploadedAt: new Date() },
  ],
  bids: [
    { id: 'b10', amount: 892000, bidderId: 'b1', listingId: 'mock-1', timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), isWinning: true, bidder: { id: 'b1', name: 'Bidder #1' } },
    { id: 'b9', amount: 888000, bidderId: 'b3', listingId: 'mock-1', timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000), isWinning: false, bidder: { id: 'b3', name: 'Bidder #2' } },
    { id: 'b8', amount: 882000, bidderId: 'b2', listingId: 'mock-1', timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), isWinning: false, bidder: { id: 'b2', name: 'Bidder #3' } },
    { id: 'b7', amount: 878000, bidderId: 'b1', listingId: 'mock-1', timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), isWinning: false, bidder: { id: 'b1', name: 'Bidder #1' } },
    { id: 'b6', amount: 870000, bidderId: 'b3', listingId: 'mock-1', timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), isWinning: false, bidder: { id: 'b3', name: 'Bidder #2' } },
    { id: 'b5', amount: 862000, bidderId: 'b2', listingId: 'mock-1', timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), isWinning: false, bidder: { id: 'b2', name: 'Bidder #3' } },
    { id: 'b4', amount: 855000, bidderId: 'b1', listingId: 'mock-1', timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), isWinning: false, bidder: { id: 'b1', name: 'Bidder #1' } },
    { id: 'b3', amount: 848000, bidderId: 'b3', listingId: 'mock-1', timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), isWinning: false, bidder: { id: 'b3', name: 'Bidder #2' } },
    { id: 'b2', amount: 835000, bidderId: 'b2', listingId: 'mock-1', timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), isWinning: false, bidder: { id: 'b2', name: 'Bidder #3' } },
    { id: 'b1', amount: 820000, bidderId: 'b1', listingId: 'mock-1', timestamp: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000), isWinning: false, bidder: { id: 'b1', name: 'Bidder #1' } },
  ],
  comments: [
    { id: 'c1', text: "What's the HOA situation? Any monthly fees?", type: 'QUESTION' as const, authorId: 'b1', listingId: 'mock-1', parentId: null, createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), updatedAt: new Date(), author: { id: 'b1', name: 'Robert C.', role: 'BIDDER' as const }, replies: [{ id: 'c2', text: 'No HOA on this one — that\'s one of the great things about this property!', type: 'ANSWER' as const, authorId: 'seller-1', listingId: 'mock-1', parentId: 'c1', createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000 + 60000), updatedAt: new Date(), author: { id: 'seller-1', name: 'Marcus T. (Seller)', role: 'SELLER' as const } }] },
    { id: 'c3', text: "I walked by yesterday — the neighborhood is incredibly quiet for being so close to everything.", type: 'COMMUNITY' as const, authorId: 'b2', listingId: 'mock-1', parentId: null, createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), updatedAt: new Date(), author: { id: 'b2', name: 'Sarah M.', role: 'COMMUNITY' as const }, replies: [] },
    { id: 'c4', text: "Are there any known issues with the foundation or roof?", type: 'QUESTION' as const, authorId: 'b3', listingId: 'mock-1', parentId: null, createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), updatedAt: new Date(), author: { id: 'b3', name: 'David K.', role: 'BIDDER' as const }, replies: [{ id: 'c5', text: 'Inspection report is in the Documents section. Roof was replaced in 2022, foundation has a clean bill of health.', type: 'ANSWER' as const, authorId: 'seller-1', listingId: 'mock-1', parentId: 'c4', createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000 + 120000), updatedAt: new Date(), author: { id: 'seller-1', name: 'Marcus T. (Seller)', role: 'SELLER' as const } }] },
    { id: 'c6', text: "I'm a neighbor two houses down. This block is amazing — great neighbors, very safe. Highly recommend!", type: 'COMMUNITY' as const, authorId: 'b2', listingId: 'mock-1', parentId: null, createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), updatedAt: new Date(), author: { id: 'b2', name: 'Sarah M.', role: 'COMMUNITY' as const }, replies: [] },
  ],
  _count: { bids: 10 },
}

export default async function ListingDetailPage({ params }: { params: { id: string } }) {
  let listing = await getListing(params.id)

  if (!listing && params.id.startsWith('mock-')) {
    listing = mockListing as any
  }

  if (!listing) {
    notFound()
  }

  // Anonymize bidder names
  const totalBids = listing.bids.length
  const anonymizedListing = {
    ...listing,
    bids: listing.bids.map((bid, idx) => ({
      ...bid,
      bidder: { id: bid.bidder.id, name: `Bidder #${totalBids - idx}` },
    })),
  }

  return (
    <div className="min-h-screen pt-16">
      <ListingDetailClient listing={anonymizedListing as any} />
      <Footer />
    </div>
  )
}
