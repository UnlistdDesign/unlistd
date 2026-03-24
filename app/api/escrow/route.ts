import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

/** GET /api/escrow — get escrow accounts for the current user */
export async function GET(_request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const userId = (session.user as any).id

  const accounts = await prisma.escrowAccount.findMany({
    where: { OR: [{ buyerId: userId }, { sellerId: userId }] },
    include: {
      transactions: { orderBy: { timestamp: 'desc' } },
      listing: { select: { address: true, city: true, state: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(accounts)
}
