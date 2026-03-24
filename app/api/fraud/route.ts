import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

/** GET /api/fraud — list fraud alerts (admin only) */
export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const url = request.nextUrl
  const unresolvedOnly = url.searchParams.get('unresolved') === 'true'
  const severity = url.searchParams.get('severity')
  const listingId = url.searchParams.get('listingId')

  const alerts = await prisma.fraudAlert.findMany({
    where: {
      ...(unresolvedOnly ? { resolved: false } : {}),
      ...(severity ? { severity } : {}),
      ...(listingId ? { listingId } : {}),
    },
    include: {
      listing: { select: { address: true, city: true, state: true } },
      bid: { select: { amount: true, bidderId: true } },
    },
    orderBy: { timestamp: 'desc' },
    take: 200,
  })

  return NextResponse.json(alerts)
}
