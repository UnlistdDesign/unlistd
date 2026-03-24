import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { pusherServer } from '@/lib/pusher'
import { z } from 'zod'
import { checkBidForFraud, linkFraudAlertsToBid } from '@/lib/fraud'
import { notifyListingActivity } from '@/lib/notifications'
import crypto from 'crypto'

const placeBidSchema = z.object({
  listingId: z.string(),
  amount: z.number().min(1),
})

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userId = (session.user as any).id
  const body = await request.json()
  const result = placeBidSchema.safeParse(body)

  if (!result.success) {
    return NextResponse.json({ error: result.error.issues }, { status: 400 })
  }

  const { listingId, amount } = result.data

  // Check user is a verified bidder
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { verification: true },
  })

  if (!user?.verified) {
    return NextResponse.json({ error: 'You must be a verified bidder to place bids.' }, { status: 403 })
  }

  // Get listing
  const listing = await prisma.listing.findUnique({
    where: { id: listingId },
  })

  if (!listing) {
    return NextResponse.json({ error: 'Listing not found' }, { status: 404 })
  }

  if (listing.status !== 'ACTIVE') {
    return NextResponse.json({ error: 'This auction is not active.' }, { status: 400 })
  }

  if (listing.auctionEnd && new Date() > listing.auctionEnd) {
    return NextResponse.json({ error: 'This auction has ended.' }, { status: 400 })
  }

  if (amount <= listing.currentBid) {
    return NextResponse.json(
      { error: `Bid must be higher than current bid of $${listing.currentBid.toLocaleString()}.` },
      { status: 400 }
    )
  }

  // ── Fraud detection ───────────────────────────────────────────────────────
  // Hash the requester IP for privacy-safe storage
  const forwarded = request.headers.get('x-forwarded-for')
  const rawIp = forwarded?.split(',')[0]?.trim() ?? request.headers.get('x-real-ip') ?? ''
  const ipHash = rawIp ? crypto.createHash('sha256').update(rawIp).digest('hex') : undefined
  const userAgent = request.headers.get('user-agent') ?? undefined

  // Fetch existing bids for this listing (before persisting the new one)
  const existingBids = await prisma.bid.findMany({ where: { listingId } })

  const fraudResult = await checkBidForFraud(
    userId,
    amount,
    listing,
    existingBids,
    ipHash,
    userAgent,
  )

  if (fraudResult.blocked) {
    return NextResponse.json({ error: fraudResult.blockReason }, { status: 403 })
  }

  const hasFraudFlags = fraudResult.flags.length > 0

  // ── Persist bid + update listing ──────────────────────────────────────────
  const [bid] = await prisma.$transaction([
    prisma.bid.create({
      data: {
        amount,
        bidderId: userId,
        listingId,
        isWinning: true,
        flagged: hasFraudFlags,
        flagReason: hasFraudFlags
          ? fraudResult.flags.map(f => f.alertType).join(', ')
          : null,
        ipHash: ipHash ?? null,
        userAgent: userAgent ?? null,
      },
    }),
    prisma.bid.updateMany({
      where: { listingId, bidderId: { not: userId }, isWinning: true },
      data: { isWinning: false },
    }),
    prisma.listing.update({
      where: { id: listingId },
      data: { currentBid: amount },
    }),
  ])

  // Attach fraud alert bid references now that we have the bid ID
  if (hasFraudFlags) {
    await linkFraudAlertsToBid(fraudResult.flags.map(f => f.id), bid.id)
  }

  // ── Notifications ─────────────────────────────────────────────────────────
  try {
    await notifyListingActivity(
      listingId,
      'new_bid',
      userId,
      user.name ?? user.email,
      'New Bid Placed',
      `${user.name ?? 'A bidder'} placed a bid of $${amount.toLocaleString()}`,
      `/listings/${listingId}`,
      'View Listing',
    )
  } catch (err) {
    // Non-fatal — notifications failing should not block bid acceptance
    console.error('Notification error:', err)
  }

  // Trigger real-time update
  await pusherServer.trigger(`listing-${listingId}`, 'new-bid', {
    amount,
    timestamp: new Date(),
    flagged: hasFraudFlags,
  })

  return NextResponse.json(bid, { status: 201 })
}
