import { prisma } from './prisma'
import type { Bid, Listing, FraudAlert } from '@prisma/client'

export interface FraudCheckResult {
  blocked: boolean
  blockReason?: string
  flags: FraudAlert[]
}

/**
 * Run all 6 fraud detection rules against an incoming bid.
 * Call this BEFORE persisting the bid.
 *
 * @param bidderId    - Prisma User.id of the bidder
 * @param amount      - Bid amount in dollars
 * @param listing     - The full Listing record
 * @param allBids     - All existing bids for this listing (before this new one)
 * @param ipHash      - Optional hashed IP of the request
 * @param userAgent   - Optional raw User-Agent string
 */
export async function checkBidForFraud(
  bidderId: string,
  amount: number,
  listing: Listing,
  allBids: (Bid & { bidder?: { name: string | null } })[],
  ipHash?: string,
  userAgent?: string,
): Promise<FraudCheckResult> {
  const flags: FraudAlert[] = []

  // ── Rule 1: Self-bidding ── BLOCK ──────────────────────────────────────────
  if (bidderId === listing.sellerId) {
    return {
      blocked: true,
      blockReason: 'Self-bidding is not allowed. You cannot bid on your own listing.',
      flags: [],
    }
  }

  // ── Rule 2: Shill bidding via user associations ── FLAG high ───────────────
  const associations = await prisma.userAssociation.findMany({
    where: {
      OR: [{ userId1: bidderId }, { userId2: bidderId }],
    },
  })
  for (const assoc of associations) {
    const otherUserId = assoc.userId1 === bidderId ? assoc.userId2 : assoc.userId1
    if (otherUserId === listing.sellerId) {
      const alert = await prisma.fraudAlert.create({
        data: {
          listingId: listing.id,
          bidId: null,
          alertType: 'shill_bid',
          severity: 'high',
          description: `Bidder "${bidderId}" has a known association with seller "${listing.sellerId}" (${assoc.associationType}, confidence: ${assoc.confidence}%)`,
          evidence: JSON.stringify({
            bidderId,
            sellerId: listing.sellerId,
            associationType: assoc.associationType,
            confidence: assoc.confidence,
          }),
        },
      })
      flags.push(alert)
    }
  }

  // ── Rule 3: IP / device fingerprint match ── FLAG high ────────────────────
  if (ipHash) {
    const ipMatchingBids = allBids.filter(
      b => b.ipHash === ipHash && b.bidderId !== bidderId,
    )
    if (ipMatchingBids.length > 0) {
      const otherBidders = Array.from(new Set(ipMatchingBids.map(b => b.bidderId)))
      const alert = await prisma.fraudAlert.create({
        data: {
          listingId: listing.id,
          bidId: null,
          alertType: 'ip_match',
          severity: 'high',
          description: `IP hash match detected: bidder "${bidderId}" shares IP with ${otherBidders.join(', ')} on listing ${listing.id}`,
          evidence: JSON.stringify({ bidderId, matchingBidders: otherBidders, ipHash }),
        },
      })
      flags.push(alert)
    }
  }

  // ── Rule 4: Rapid small increments ── FLAG medium ─────────────────────────
  const bidderBidsOnListing = allBids
    .filter(b => b.bidderId === bidderId)
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())

  if (bidderBidsOnListing.length >= 2) {
    const now = new Date()
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000)
    const recentBids = bidderBidsOnListing
      .slice(-2)
      .filter(b => new Date(b.timestamp) > oneHourAgo)

    if (recentBids.length >= 2) {
      const increments: number[] = []
      for (let i = 1; i < recentBids.length; i++) {
        increments.push(recentBids[i].amount - recentBids[i - 1].amount)
      }
      increments.push(amount - recentBids[recentBids.length - 1].amount)

      const allSmall = increments.every(inc => inc > 0 && inc < 2000)
      if (allSmall) {
        const alert = await prisma.fraudAlert.create({
          data: {
            listingId: listing.id,
            bidId: null,
            alertType: 'rapid_increment',
            severity: 'medium',
            description: `Rapid small bid increments from "${bidderId}": ${increments.length + 1} bids with <$2,000 increments within 1 hour`,
            evidence: JSON.stringify({ bidderId, increments, bidsInWindow: recentBids.length + 1 }),
          },
        })
        flags.push(alert)
      }
    }
  }

  // ── Rule 5: Bidder pattern — only bids on one seller ── FLAG medium ────────
  const allBidsByUser = await prisma.bid.findMany({
    where: { bidderId },
    select: { listingId: true },
  })
  const listingIdsBidOn = Array.from(new Set(allBidsByUser.map(b => b.listingId)))

  if (listingIdsBidOn.length >= 2) {
    const thoseListings = await prisma.listing.findMany({
      where: { id: { in: listingIdsBidOn } },
      select: { sellerId: true },
    })
    const uniqueSellerIds = Array.from(new Set(thoseListings.map(l => l.sellerId)))
    if (uniqueSellerIds.length === 1 && uniqueSellerIds[0] !== bidderId) {
      const alert = await prisma.fraudAlert.create({
        data: {
          listingId: listing.id,
          bidId: null,
          alertType: 'bid_pattern',
          severity: 'medium',
          description: `Bidder "${bidderId}" exclusively bids on listings from seller "${uniqueSellerIds[0]}" (${listingIdsBidOn.length} listings)`,
          evidence: JSON.stringify({
            bidderId,
            sellerId: uniqueSellerIds[0],
            listingCount: listingIdsBidOn.length,
          }),
        },
      })
      flags.push(alert)
    }
  }

  // ── Rule 6: Late-auction price pumping ── FLAG low ────────────────────────
  if (listing.auctionEnd) {
    const biddingEnd = new Date(listing.auctionEnd)
    const oneHourBefore = new Date(biddingEnd.getTime() - 60 * 60 * 1000)
    const now = new Date()

    if (now > oneHourBefore && now < biddingEnd) {
      const otherListingBids = allBidsByUser.filter(b => b.listingId !== listing.id)
      if (otherListingBids.length === 0) {
        const alert = await prisma.fraudAlert.create({
          data: {
            listingId: listing.id,
            bidId: null,
            alertType: 'late_pump',
            severity: 'low',
            description: `Late-auction bid from "${bidderId}" who has no bidding history on other listings`,
            evidence: JSON.stringify({
              bidderId,
              timeToEnd: biddingEnd.getTime() - now.getTime(),
              otherListingBids: 0,
            }),
          },
        })
        flags.push(alert)
      }
    }
  }

  // ── Trust score decrement ─────────────────────────────────────────────────
  if (flags.length > 0) {
    const decrease = flags.reduce((sum, f) => {
      if (f.severity === 'high') return sum + 10
      if (f.severity === 'medium') return sum + 5
      return sum + 2
    }, 0)

    const user = await prisma.user.findUnique({ where: { id: bidderId } })
    if (user) {
      await prisma.user.update({
        where: { id: bidderId },
        data: { trustScore: Math.max(0, (user.trustScore ?? 100) - decrease) },
      })
    }
  }

  return { blocked: false, flags }
}

/**
 * Attach the saved bid ID to any flags that were created without one.
 */
export async function linkFraudAlertsToBid(
  flagIds: string[],
  bidId: string,
): Promise<void> {
  if (flagIds.length === 0) return
  await prisma.fraudAlert.updateMany({
    where: { id: { in: flagIds }, bidId: null },
    data: { bidId },
  })
}
