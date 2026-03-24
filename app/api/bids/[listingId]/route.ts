import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: { listingId: string } }
) {
  const bids = await prisma.bid.findMany({
    where: { listingId: params.listingId },
    orderBy: { timestamp: 'desc' },
    include: {
      bidder: { select: { id: true } },
    },
  })

  // Anonymize bidder names
  const anonymized = bids.map((bid, idx) => ({
    id: bid.id,
    amount: bid.amount,
    timestamp: bid.timestamp,
    isWinning: bid.isWinning,
    bidder: { name: `Bidder #${bids.length - idx}` },
  }))

  return NextResponse.json(anonymized)
}
