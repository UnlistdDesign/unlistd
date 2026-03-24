import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

/** POST /api/funds/[id]/verify — simulate verification and set a mock balance */
export async function POST(
  _request: NextRequest,
  { params }: { params: { id: string } },
) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Simulate a verified balance between $200k–$2M
  const mockBalance = Math.floor(200_000 + Math.random() * 1_800_000)

  const link = await prisma.bankLink.update({
    where: { id: params.id },
    data: {
      verificationStatus: 'verified',
      availableBalance: mockBalance,
      currentBalance: mockBalance,
      lastVerifiedAt: new Date(),
    },
  })
  return NextResponse.json(link)
}
