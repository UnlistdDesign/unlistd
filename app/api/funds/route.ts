import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const linkSchema = z.object({
  institutionName: z.string(),
  institutionId: z.string(),
  accountType: z.string(),
  accountMask: z.string(),
})

/** GET /api/funds — list the current user's bank links */
export async function GET(_request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const userId = (session.user as any).id
  const links = await prisma.bankLink.findMany({
    where: { userId },
    orderBy: { linkedAt: 'desc' },
  })
  return NextResponse.json(links)
}

/** POST /api/funds — link a bank account */
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const userId = (session.user as any).id
  const body = await request.json()
  const parsed = linkSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues }, { status: 400 })

  const link = await prisma.bankLink.create({
    data: { userId, ...parsed.data },
  })
  return NextResponse.json(link, { status: 201 })
}
