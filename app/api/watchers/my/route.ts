import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

/** GET /api/watchers/my — return all watched listings for the current user */
export async function GET(_request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const userId = (session.user as any).id

  const watchers = await prisma.watcher.findMany({
    where: { userId },
    include: {
      listing: {
        include: { photos: { where: { isPrimary: true }, take: 1 } },
      },
    },
    orderBy: { addedAt: 'desc' },
  })

  return NextResponse.json(watchers.map(w => w.listing))
}
