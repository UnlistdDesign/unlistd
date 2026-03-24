import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

/** POST /api/fraud/[id]/resolve */
export async function POST(
  _request: NextRequest,
  { params }: { params: { id: string } },
) {
  const session = await getServerSession(authOptions)
  if (!session?.user || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const alert = await prisma.fraudAlert.update({
    where: { id: params.id },
    data: {
      resolved: true,
      resolvedBy: (session.user as any).id,
    },
  })
  return NextResponse.json(alert)
}
