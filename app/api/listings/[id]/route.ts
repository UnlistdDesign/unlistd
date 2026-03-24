import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const listing = await prisma.listing.findUnique({
    where: { id: params.id },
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
            include: {
              author: { select: { id: true, name: true, role: true } },
            },
            orderBy: { createdAt: 'asc' },
          },
        },
      },
      seller: { select: { id: true, name: true, verified: true } },
      _count: { select: { bids: true } },
    },
  })

  if (!listing) {
    return NextResponse.json({ error: 'Listing not found' }, { status: 404 })
  }

  // Anonymize bidder names
  const anonymizedListing = {
    ...listing,
    bids: listing.bids.map((bid, idx) => ({
      ...bid,
      bidder: {
        id: bid.bidder.id,
        name: `Bidder #${listing.bids.length - idx}`,
      },
    })),
  }

  return NextResponse.json(anonymizedListing)
}
